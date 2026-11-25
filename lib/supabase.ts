/**
 * Cliente mínimo do Supabase (REST + Storage) usando apenas fetch.
 * Só roda no servidor: usa a chave SECRETA, que nunca vai para o navegador.
 */
export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

interface Conf {
  url: string
  key: string
}

export function conf(): Conf | null {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  return url && key ? { url: url.replace(/\/+$/, ''), key } : null
}

export const dbConfigured = () => !!conf()

function headers(c: Conf, extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { apikey: c.key, ...extra }
  // Chaves antigas (JWT) também precisam do cabeçalho Authorization.
  if (/^eyJ/.test(c.key)) h.Authorization = `Bearer ${c.key}`
  return h
}

type Cache = { revalidate?: number; tags?: string[] } | 'no-store'

interface Options {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  query?: string
  body?: unknown
  prefer?: string
  cache?: Cache
}

/** Chamada à API REST (PostgREST) de uma tabela. */
export async function rest<T = unknown>(table: string, opts: Options = {}): Promise<T> {
  const c = conf()
  if (!c) throw new HttpError(503, 'Banco de dados não configurado (variáveis SUPABASE_URL e SUPABASE_SECRET_KEY).')
  const method = opts.method || 'GET'
  const init: RequestInit & { next?: { revalidate?: number; tags?: string[] } } = {
    method,
    headers: headers(c, {
      'Content-Type': 'application/json',
      ...(opts.prefer ? { Prefer: opts.prefer } : {}),
    }),
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  }
  if (method === 'GET') {
    if (opts.cache && opts.cache !== 'no-store') init.next = opts.cache
    else init.cache = 'no-store'
  } else {
    init.cache = 'no-store'
  }
  const res = await fetch(`${c.url}/rest/v1/${table}${opts.query || ''}`, init)
  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    console.error(`[supabase] ${method} ${table} -> ${res.status} ${detail.slice(0, 300)}`)
    throw new HttpError(
      502,
      `Erro ao acessar o banco de dados (${res.status}). Confira as chaves do Supabase e se o schema.sql foi executado.`,
    )
  }
  if (method === 'GET') return (await res.json()) as T
  return undefined as T
}

const MIME: Record<string, { ext: string; ok: (b: Buffer) => boolean }> = {
  'image/jpeg': { ext: '.jpg', ok: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  'image/png': { ext: '.png', ok: (b) => b[0] === 0x89 && b.toString('latin1', 1, 4) === 'PNG' },
  'image/webp': {
    ext: '.webp',
    ok: (b) => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP',
  },
}

export const MAX_IMAGE_BYTES = 3 * 1024 * 1024

/** Envia uma imagem para o bucket público "banners" e devolve o endereço público. */
export async function uploadImage(buf: Buffer, mime: string, name: string): Promise<string> {
  const c = conf()
  if (!c) throw new HttpError(503, 'Banco de dados não configurado.')
  const type = MIME[mime]
  if (!type || !type.ok(buf)) throw new HttpError(400, 'Imagem inválida (use JPG, PNG ou WebP).')
  if (buf.length > MAX_IMAGE_BYTES) throw new HttpError(400, 'Imagem acima de 3 MB.')
  const file = name + type.ext
  const res = await fetch(`${c.url}/storage/v1/object/banners/${file}`, {
    method: 'POST',
    headers: headers(c, { 'Content-Type': mime, 'x-upsert': 'false', 'cache-control': 'max-age=31536000' }),
    body: new Uint8Array(buf),
  })
  if (!res.ok) {
    console.error(`[supabase] upload -> ${res.status} ${(await res.text().catch(() => '')).slice(0, 300)}`)
    throw new HttpError(502, `Falha ao enviar a imagem (${res.status}). Confira se o bucket público "banners" existe (rode o schema.sql).`)
  }
  return `${c.url}/storage/v1/object/public/banners/${file}`
}

export const storagePublicPrefix = () => {
  const c = conf()
  return c ? `${c.url}/storage/v1/object/public/` : ''
}
