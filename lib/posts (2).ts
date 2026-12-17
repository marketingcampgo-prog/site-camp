import { dbConfigured, rest } from './supabase'
import { SITE_TAG } from './db'
import { EXAMPLE_POSTS } from './exemplo'

export interface Post {
  id: number
  slug: string
  titulo: string
  resumo: string
  conteudo: string
  capa: string
  capa_alt: string
  categoria: string
  autor: string
  publicado: boolean
  publicado_em: string | null
  seo_titulo: string
  seo_descricao: string
  leitura: number
  atualizado: string
}

export type PostCardData = Pick<Post, 'id' | 'slug' | 'titulo' | 'resumo' | 'capa' | 'capa_alt' | 'categoria' | 'autor' | 'publicado_em' | 'leitura'>
export type PostListItem = Pick<Post, 'id' | 'slug' | 'titulo' | 'categoria' | 'publicado' | 'publicado_em' | 'atualizado'>

const CACHE = { revalidate: 60, tags: [SITE_TAG] }
const CARD_COLS = 'id,slug,titulo,resumo,capa,capa_alt,categoria,autor,publicado_em,leitura'

/** "Título Bonito: Ação!" -> "titulo-bonito-acao" */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' e ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90)
    .replace(/-+$/, '')
}

export const readingMinutes = (text: string) => Math.max(1, Math.ceil(text.trim().split(/\s+/).filter(Boolean).length / 200))

const isLive = (p: { publicado_em: string | null }) => !p.publicado_em || new Date(p.publicado_em).getTime() <= Date.now()

/** Posts publicados (mais novos primeiro). Posts agendados só aparecem depois da data. */
const exampleCards = (limit: number): PostCardData[] => EXAMPLE_POSTS.slice(0, limit)

export async function getPosts(limit = 100): Promise<PostCardData[]> {
  if (!dbConfigured()) return exampleCards(limit)
  try {
    const rows = await rest<PostCardData[]>('posts', {
      query: `?publicado=eq.true&order=publicado_em.desc&select=${CARD_COLS}`,
      cache: CACHE,
    })
    return rows.filter(isLive).slice(0, limit)
  } catch (e) {
    console.error('[getPosts]', (e as Error).message)
    return exampleCards(limit)
  }
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!dbConfigured()) return EXAMPLE_POSTS.find((p) => p.slug === slug) || null
  try {
    const rows = await rest<Post[]>('posts', {
      query: `?slug=eq.${encodeURIComponent(slug)}&publicado=eq.true&select=*`,
      cache: CACHE,
    })
    return rows[0] && isLive(rows[0]) ? rows[0] : null
  } catch (e) {
    console.error('[getPost]', (e as Error).message)
    return EXAMPLE_POSTS.find((p) => p.slug === slug) || null
  }
}

/** Para o sitemap: slug + data de atualização. */
export async function getPostsForSitemap() {
  if (!dbConfigured()) return EXAMPLE_POSTS
  try {
    const rows = await rest<{ slug: string; atualizado: string; publicado_em: string | null }[]>('posts', {
      query: '?publicado=eq.true&select=slug,atualizado,publicado_em',
      cache: CACHE,
    })
    return rows.filter(isLive)
  } catch {
    return EXAMPLE_POSTS
  }
}

/* ---------- Painel (sem cache) ---------- */
export const listPostsAdmin = () =>
  rest<PostListItem[]>('posts', {
    query: '?order=atualizado.desc&select=id,slug,titulo,categoria,publicado,publicado_em,atualizado',
    cache: 'no-store',
  })

export async function getPostAdmin(id: number): Promise<Post | null> {
  const rows = await rest<Post[]>('posts', { query: `?id=eq.${id}&select=*`, cache: 'no-store' })
  return rows[0] || null
}

export async function slugTaken(slug: string, exceptId: number) {
  const rows = await rest<{ id: number }[]>('posts', {
    query: `?slug=eq.${encodeURIComponent(slug)}&id=neq.${exceptId}&select=id`,
    cache: 'no-store',
  })
  return rows.length > 0
}

export const savePost = (p: Omit<Post, 'atualizado'> & { criado?: string }) =>
  rest('posts', {
    method: 'POST',
    query: '?on_conflict=id',
    prefer: 'resolution=merge-duplicates,return=minimal',
    body: { ...p, atualizado: new Date().toISOString() },
  })

export const deletePost = (id: number) => rest('posts', { method: 'DELETE', query: `?id=eq.${id}`, prefer: 'return=minimal' })

const fmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' })
export const formatDate = (iso: string | null) => (iso ? fmt.format(new Date(iso)) : '')
