import { rest, dbConfigured } from './supabase'
import { EXAMPLE_BANNERS } from './exemplo'
import {
  DEFAULT_CONFIG,
  DEFAULT_VAGAS,
  type Banner,
  type SiteConfig,
  type Vaga,
} from './site'

export const SITE_TAG = 'site'
const PUBLIC_CACHE = { revalidate: 60, tags: [SITE_TAG] }

export interface PublicSite {
  config: SiteConfig
  banners: Banner[]
  vagas: Vaga[]
}

/** Dados públicos. Se o banco falhar, o site continua no ar com os valores padrão. */
export async function getPublicSite(): Promise<PublicSite> {
  const fallback: PublicSite = { config: DEFAULT_CONFIG, banners: EXAMPLE_BANNERS, vagas: DEFAULT_VAGAS.filter((v) => v.ativa) }
  if (!dbConfigured()) return fallback
  try {
    const [cfg, banners, vagas] = await Promise.all([
      rest<{ data: Partial<SiteConfig> }[]>('site_config', { query: '?id=eq.1&select=data', cache: PUBLIC_CACHE }),
      rest<Banner[]>('banners', {
        query: '?ativo=eq.true&order=ordem.asc&select=id,desktop,mobile,alt,link,ativo',
        cache: PUBLIC_CACHE,
      }),
      rest<Vaga[]>('vagas', {
        query: '?ativa=eq.true&order=ordem.asc&select=id,empresa,titulo,area,local,carga,link,ativa,salario,logo,nova,capa',
        cache: PUBLIC_CACHE,
      }),
    ])
    return {
      config: { ...DEFAULT_CONFIG, ...(cfg[0]?.data || {}) },
      banners,
      vagas,
    }
  } catch (e) {
    console.error('[getPublicSite]', (e as Error).message)
    return fallback
  }
}

/* ---------- Painel administrativo (sem cache) ---------- */

export async function getAdminContent() {
  const [cfg, banners, vagas] = await Promise.all([
    rest<{ data: Partial<SiteConfig> }[]>('site_config', { query: '?id=eq.1&select=data', cache: 'no-store' }),
    rest<Banner[]>('banners', { query: '?order=ordem.asc&select=id,desktop,mobile,alt,link,ativo', cache: 'no-store' }),
    rest<Vaga[]>('vagas', {
      query: '?order=ordem.asc&select=id,empresa,titulo,area,local,carga,link,ativa,salario,logo,nova,capa',
      cache: 'no-store',
    }),
  ])
  return { config: { ...DEFAULT_CONFIG, ...(cfg[0]?.data || {}) } as SiteConfig, banners, vagas }
}

export const saveConfig = (config: SiteConfig) =>
  rest('site_config', {
    method: 'POST',
    query: '?on_conflict=id',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: { id: 1, data: config, updated_at: new Date().toISOString() },
  })

/** Grava a lista inteira na ordem recebida e apaga o que foi removido. */
async function saveList(table: 'vagas' | 'banners', rows: { id: number }[]) {
  if (rows.length) {
    await rest(table, {
      method: 'POST',
      query: '?on_conflict=id',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: rows.map((r, ordem) => ({ ...r, ordem, updated_at: new Date().toISOString() })),
    })
  }
  const keep = rows.map((r) => r.id).join(',')
  await rest(table, { method: 'DELETE', query: rows.length ? `?id=not.in.(${keep})` : '?id=not.is.null', prefer: 'return=minimal' })
}

export const saveVagas = (v: Vaga[]) => saveList('vagas', v)
export const saveBanners = (b: Banner[]) => saveList('banners', b)

/* ---------- Usuários do painel ---------- */

export type Role = 'admin' | 'vagas' | 'blog'
export const ROLES: Role[] = ['admin', 'vagas', 'blog']

export interface AdminUser {
  id: string
  usuario: string
  /** Nome de exibição: é a assinatura dos posts do usuário de blog. */
  nome?: string
  role: Role
  pw: { salt: string; hash: string }
  totp: { enc: string; last: number } | null
  criado: string
}

const USER_COLS = 'id,usuario,role,pw,totp,criado'
const USER_COLS_NOME = 'id,usuario,nome,role,pw,totp,criado'

/** Lê usuários com a coluna "nome"; se o banco ainda não tem a coluna (schema 14 não executado), lê sem ela. */
async function readUsers(query: string): Promise<AdminUser[]> {
  try {
    return await rest<AdminUser[]>('admin_users', { query: `${query}&select=${USER_COLS_NOME}`, cache: 'no-store' })
  } catch {
    return rest<AdminUser[]>('admin_users', { query: `${query}&select=${USER_COLS}`, cache: 'no-store' })
  }
}

export const listUsers = () => readUsers('?order=criado.asc')

export async function getUserById(id: string) {
  return (await readUsers(`?id=eq.${encodeURIComponent(id)}`))[0] || null
}

export async function getUserByName(usuario: string) {
  return (await readUsers(`?usuario=eq.${encodeURIComponent(usuario)}`))[0] || null
}

export async function saveUser(u: AdminUser) {
  const send = (body: AdminUser) =>
    rest('admin_users', { method: 'POST', query: '?on_conflict=id', prefer: 'resolution=merge-duplicates,return=minimal', body })
  try {
    await send(u)
  } catch (e) {
    // Banco sem a coluna "nome" ainda: grava sem ela para não travar o painel.
    const { nome: _ignorado, ...semNome } = u
    void _ignorado
    if (u.nome === undefined) throw e
    await send(semNome as AdminUser)
  }
}

export const deleteUser = (id: string) =>
  rest('admin_users', { method: 'DELETE', query: `?id=eq.${encodeURIComponent(id)}`, prefer: 'return=minimal' })

/* ---------- Limite de tentativas de login ---------- */

interface Attempt {
  key: string
  n: number
  bloqueado_ate: string | null
}

export async function getAttempt(key: string): Promise<Attempt> {
  const r = await rest<Attempt[]>('login_attempts', {
    query: `?key=eq.${encodeURIComponent(key)}&select=key,n,bloqueado_ate`,
    cache: 'no-store',
  })
  return r[0] || { key, n: 0, bloqueado_ate: null }
}

export const saveAttempt = (a: Attempt) =>
  rest('login_attempts', {
    method: 'POST',
    query: '?on_conflict=key',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: a,
  })

export const clearAttempt = (key: string) =>
  rest('login_attempts', { method: 'DELETE', query: `?key=eq.${encodeURIComponent(key)}`, prefer: 'return=minimal' })

/* ---------- Contatos de empresas (leads) ---------- */

export interface Lead {
  id: number
  criado: string
  empresa: string
  nome: string
  email: string
  telefone: string
  funcionarios: number | null
  aprendizes: number | null
  mensagem: string
  origem: string
  lido: boolean
}

export const saveLead = (l: Lead) =>
  rest('leads', { method: 'POST', query: '?on_conflict=id', prefer: 'resolution=merge-duplicates,return=minimal', body: l })

export const listLeads = () =>
  rest<Lead[]>('leads', { query: '?order=criado.desc&limit=1000&select=*', cache: 'no-store' })

export const markLead = (id: number, lido: boolean) =>
  rest('leads', { method: 'PATCH', query: `?id=eq.${Number(id)}`, prefer: 'return=minimal', body: { lido } })

export const deleteLead = (id: number) =>
  rest('leads', { method: 'DELETE', query: `?id=eq.${Number(id)}`, prefer: 'return=minimal' })

/* ---------- Estatísticas agregadas ---------- */

export async function bump(chave: string) {
  const dia = new Date().toISOString().slice(0, 10)
  const id = `${dia}|${chave}`
  const cur = await rest<{ n: number }[]>('stats', { query: `?id=eq.${encodeURIComponent(id)}&select=n`, cache: 'no-store' })
  await rest('stats', {
    method: 'POST',
    query: '?on_conflict=id',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: { id, dia, chave, n: (cur[0]?.n || 0) + 1 },
  })
}

export async function statsSince(days: number) {
  const from = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10)
  return rest<{ dia: string; chave: string; n: number }[]>('stats', {
    query: `?dia=gte.${from}&order=dia.asc&limit=20000&select=dia,chave,n`,
    cache: 'no-store',
  })
}
