/**
 * Autenticação do painel: senha (scrypt) + 2FA por aplicativo (TOTP, RFC 6238).
 * Sessão = cookie assinado (HMAC). O perfil do usuário é SEMPRE lido do banco,
 * então remover ou rebaixar um usuário vale na hora.
 */
import crypto from 'node:crypto'
import { HttpError } from './supabase'
import { getAttempt, saveAttempt, clearAttempt, getUserById, type AdminUser, type Role } from './db'

export const COOKIE = 'camp_s'
const SESSION_MS = 8 * 3600e3
const TICKET_MS = 10 * 60e3

/* ---------- segredos, tickets e cookies assinados ---------- */
const secret = () => process.env.SESSION_SECRET || ''

export function needSecret() {
  if (secret().length < 16) throw new HttpError(503, 'Configure a variável SESSION_SECRET (mínimo 16 caracteres).')
}

const mac = (d: string) => crypto.createHmac('sha256', secret()).update(d).digest('base64url')

export function sign(payload: Record<string, unknown>, ttlMs: number): string {
  needSecret()
  const data = Buffer.from(JSON.stringify({ e: Date.now() + ttlMs, ...payload })).toString('base64url')
  return `${data}.${mac(data)}`
}

export function unsign<T = Record<string, unknown>>(token: unknown): (T & { e: number }) | null {
  if (secret().length < 16 || typeof token !== 'string') return null
  const m = /^([\w-]+)\.([\w-]+)$/.exec(token)
  if (!m) return null
  const a = Buffer.from(m[2])
  const b = Buffer.from(mac(m[1]))
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const p = JSON.parse(Buffer.from(m[1], 'base64url').toString()) as T & { e: number }
    return p.e > Date.now() ? p : null
  } catch {
    return null
  }
}

export function cookieHeader(req: Request, value: string, maxAgeSeconds: number) {
  const secure = process.env.VERCEL || req.headers.get('x-forwarded-proto') === 'https' ? '; Secure' : ''
  return `${COOKIE}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAgeSeconds}${secure}`
}

/* ---------- criptografia do segredo do 2FA (AES-256-GCM) ---------- */
const encKey = () => crypto.createHash('sha256').update('totp:' + secret()).digest()

export function encrypt(text: string): string {
  needSecret()
  const iv = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', encKey(), iv)
  const ct = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return [iv, c.getAuthTag(), ct].map((x) => x.toString('base64url')).join('.')
}

export function decrypt(s: string): string {
  try {
    const [iv, tag, ct] = s.split('.').map((x) => Buffer.from(x, 'base64url'))
    const d = crypto.createDecipheriv('aes-256-gcm', encKey(), iv)
    d.setAuthTag(tag)
    return Buffer.concat([d.update(ct), d.final()]).toString('utf8')
  } catch {
    throw new HttpError(500, 'Não foi possível ler o segredo do 2FA (o SESSION_SECRET foi alterado?). Peça a um administrador para redefinir seu 2FA.')
  }
}

/* ---------- TOTP ---------- */
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

function base32Encode(buf: Buffer): string {
  let bits = ''
  let out = ''
  for (const x of buf) bits += x.toString(2).padStart(8, '0')
  for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]
  return out
}

function base32Decode(s: string): Buffer {
  let bits = ''
  for (const c of s.replace(/=+$/, '')) bits += B32.indexOf(c).toString(2).padStart(5, '0')
  const out: number[] = []
  for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2))
  return Buffer.from(out)
}

export function hotp(key: Buffer, counter: number): string {
  const b = Buffer.alloc(8)
  b.writeBigUInt64BE(BigInt(counter))
  const h = crypto.createHmac('sha1', key).update(b).digest()
  const o = h[19] & 15
  const n = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]
  return String(n % 1e6).padStart(6, '0')
}

/** Devolve o "passo" (janela de 30s) aceito, ou 0. Recusa passos já usados (anti-replay). */
export function verifyTotp(secretB32: string, code: unknown, lastStep: number, now = Date.now()): number {
  const digits = String(code ?? '').replace(/\D/g, '')
  if (digits.length !== 6) return 0
  const key = base32Decode(secretB32)
  const t = Math.floor(now / 30000)
  for (const d of [-1, 0, 1]) {
    const step = t + d
    if (step > (lastStep || 0) && crypto.timingSafeEqual(Buffer.from(hotp(key, step)), Buffer.from(digits))) return step
  }
  return 0
}

export const newTotpSecret = () => base32Encode(crypto.randomBytes(20))

export const otpUri = (user: string, sec: string) =>
  `otpauth://totp/${encodeURIComponent('CAMP Goiânia:' + user)}?secret=${sec}&issuer=${encodeURIComponent('CAMP Goiânia')}&algorithm=SHA1&digits=6&period=30`

/* ---------- senhas ---------- */
const scrypt = (pw: string, salt: Buffer) => crypto.scryptSync(String(pw), salt, 64)
export const MIN_PASSWORD = 10

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16)
  return { salt: salt.toString('hex'), hash: scrypt(pw, salt).toString('hex') }
}

export function checkPassword(rec: { salt: string; hash: string }, pw: string) {
  const h = scrypt(pw, Buffer.from(rec.salt, 'hex'))
  const e = Buffer.from(rec.hash, 'hex')
  return h.length === e.length && crypto.timingSafeEqual(h, e)
}

/** Gasta o mesmo tempo de uma verificação real (evita descobrir quais usuários existem). */
const DUMMY_SALT = crypto.randomBytes(16)
export const fakePasswordCheck = (pw: string) => void scrypt(pw, DUMMY_SALT)

export const sha = (s: string) => crypto.createHash('sha256').update(String(s)).digest()
export const normalizeUser = (s: unknown) => String(s ?? '').trim().toLowerCase()

export const envAdmin = () => ({
  usuario: normalizeUser(process.env.ADMIN_USER || 'admin'),
  senha: process.env.ADMIN_PASSWORD || '',
})

/* ---------- limite de tentativas (5 erros = 15 minutos de bloqueio, por IP) ---------- */
export const clientIp = (req: Request) =>
  String(req.headers.get('x-vercel-forwarded-for') || req.headers.get('x-forwarded-for') || '?').split(',')[0].trim()

const attemptKey = (req: Request) => 'fail:' + crypto.createHash('sha256').update(clientIp(req)).digest('hex').slice(0, 32)

export async function limitCheck(req: Request) {
  const a = await getAttempt(attemptKey(req))
  if (a.bloqueado_ate && new Date(a.bloqueado_ate).getTime() > Date.now())
    throw new HttpError(429, 'Muitas tentativas. Aguarde 15 minutos.')
  return a
}

export async function limitHit(a: Awaited<ReturnType<typeof getAttempt>>) {
  a.n += 1
  if (a.n >= 5) {
    a.bloqueado_ate = new Date(Date.now() + 15 * 60e3).toISOString()
    a.n = 0
  }
  await saveAttempt(a)
}

export async function limitClear(a: Awaited<ReturnType<typeof getAttempt>>) {
  if (a.n || a.bloqueado_ate) await clearAttempt(a.key)
}

/* ---------- sessão ---------- */
export const newSession = (userId: string) =>
  sign({ u: userId, c: crypto.randomBytes(16).toString('hex') }, SESSION_MS)

export const newTicket = (payload: Record<string, unknown>) => sign(payload, TICKET_MS)

interface AuthOptions {
  /** Exige o cabeçalho X-CSRF-Token (use em POST/PUT/DELETE). */
  mutating?: boolean
  role?: Role | Role[]
}

export async function requireAuth(req: Request, opts: AuthOptions = {}): Promise<{ user: AdminUser; csrf: string }> {
  needSecret()
  const m = /(?:^|;\s*)camp_s=([\w.-]+)/.exec(req.headers.get('cookie') || '')
  const p = m && unsign<{ u?: string; c?: string }>(m[1])
  if (!p || !p.u) throw new HttpError(401, 'Faça login.')
  const user = await getUserById(p.u)
  if (!user) throw new HttpError(401, 'Faça login.')
  const csrf = p.c || ''
  if (opts.mutating && req.headers.get('x-csrf-token') !== csrf) throw new HttpError(403, 'Sessão expirada. Recarregue a página.')
  if (opts.role && ![opts.role].flat().includes(user.role)) throw new HttpError(403, 'Você não tem permissão para isto.')
  return { user, csrf }
}
