import crypto from 'node:crypto'
import { handle, json, readJson } from '@/lib/api'
import { HttpError } from '@/lib/supabase'
import { MIN_PASSWORD, hashPassword, normalizeUser, requireAuth } from '@/lib/auth'
import { ROLES, deleteUser, listUsers, saveUser, type AdminUser, type Role } from '@/lib/db'
import { str } from '@/lib/validate'

export const dynamic = 'force-dynamic'

const publicView = (u: AdminUser) => ({ id: u.id, usuario: u.usuario, nome: u.nome || '', role: u.role, tfa: !!u.totp, criado: u.criado })
const isRole = (r: unknown): r is Role => ROLES.includes(r as Role)
const passwordError = () => new HttpError(400, `A senha precisa ter ${MIN_PASSWORD} caracteres ou mais.`)
const lastAdmin = () => new HttpError(400, 'Mantenha pelo menos um administrador.')

/** Gestão de usuários (somente administrador). */
export const GET = handle(async (req) => {
  await requireAuth(req, { role: 'admin' })
  return json({ usuarios: (await listUsers()).map(publicView) })
})

export const POST = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: 'admin' })
  const body = await readJson(req)
  const name = normalizeUser(body.usuario)
  if (!/^[a-z0-9._@-]{3,60}$/.test(name)) throw new HttpError(400, 'Usuário inválido: use 3 a 60 caracteres (letras, números, . _ @ -).')
  if (str(body.senha, 100).length < MIN_PASSWORD) throw passwordError()
  if (!isRole(body.role)) throw new HttpError(400, 'Perfil inválido.')
  const users = await listUsers()
  if (users.some((u) => u.usuario === name)) throw new HttpError(400, 'Já existe um usuário com esse nome.')
  await saveUser({
    id: crypto.randomBytes(8).toString('hex'),
    usuario: name,
    nome: str(body.nome, 80),
    role: body.role,
    pw: hashPassword(String(body.senha)),
    totp: null,
    criado: new Date().toISOString(),
  })
  return json({ usuarios: (await listUsers()).map(publicView) })
})

export const PUT = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: 'admin' })
  const body = await readJson(req)
  const users = await listUsers()
  const target = users.find((u) => u.id === body.id)
  if (!target) throw new HttpError(404, 'Usuário não encontrado.')

  if (body.role !== undefined) {
    if (!isRole(body.role)) throw new HttpError(400, 'Perfil inválido.')
    if (target.role === 'admin' && body.role !== 'admin' && users.filter((u) => u.role === 'admin').length < 2) throw lastAdmin()
    target.role = body.role
  }
  if (body.senha) {
    if (str(body.senha, 100).length < MIN_PASSWORD) throw passwordError()
    target.pw = hashPassword(String(body.senha))
  }
  if (body.nome !== undefined) target.nome = str(body.nome, 80)
  if (body.reset2fa) target.totp = null
  await saveUser(target)
  return json({ usuarios: (await listUsers()).map(publicView) })
})

export const DELETE = handle(async (req) => {
  const { user } = await requireAuth(req, { mutating: true, role: 'admin' })
  const id = new URL(req.url).searchParams.get('id')
  const users = await listUsers()
  const target = users.find((u) => u.id === id)
  if (!target) throw new HttpError(404, 'Usuário não encontrado.')
  if (target.id === user.id) throw new HttpError(400, 'Você não pode excluir o seu próprio usuário.')
  if (target.role === 'admin' && users.filter((u) => u.role === 'admin').length < 2) throw lastAdmin()
  await deleteUser(target.id)
  return json({ usuarios: (await listUsers()).filter((u) => u.id !== target.id).map(publicView) })
})
