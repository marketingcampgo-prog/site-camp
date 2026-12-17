import crypto from 'node:crypto'
import { handle, json, readJson } from '@/lib/api'
import { HttpError } from '@/lib/supabase'
import { getUserById, listUsers, saveUser, type AdminUser } from '@/lib/db'
import {
  cookieHeader, decrypt, encrypt, envAdmin, hashPassword, limitCheck, limitClear, limitHit,
  newSession, unsign, verifyTotp,
} from '@/lib/auth'

export const dynamic = 'force-dynamic'

interface Ticket {
  u: string
  p: 'login' | 'setup'
  n?: string
  s?: string
}

const expired = () => new HttpError(401, 'Login expirado. Entre novamente.')

/** Etapa 2: código de 6 dígitos do aplicativo autenticador. Cria a sessão. */
export const POST = handle(async (req) => {
  const attempt = await limitCheck(req)
  const body = await readJson(req)
  const ticket = unsign<Ticket>(body.ticket)
  if (!ticket) throw expired()

  let user: AdminUser

  if (ticket.p === 'login') {
    const found = await getUserById(ticket.u)
    if (!found || !found.totp) throw expired()
    const step = verifyTotp(decrypt(found.totp.enc), body.codigo, found.totp.last)
    if (!step) {
      await limitHit(attempt)
      throw new HttpError(401, 'Código inválido ou já utilizado.')
    }
    found.totp.last = step
    user = found
  } else if (ticket.p === 'setup' && ticket.s) {
    const secret = decrypt(ticket.s)
    const step = verifyTotp(secret, body.codigo, 0)
    if (!step) {
      await limitHit(attempt)
      throw new HttpError(401, 'Código inválido. Confira a hora do celular e tente de novo.')
    }
    if (ticket.u === 'env') {
      if ((await listUsers()).length) throw new HttpError(409, 'O administrador inicial já foi criado.')
      const env = envAdmin()
      if (!env.senha || env.usuario !== ticket.n) throw expired()
      user = {
        id: crypto.randomBytes(8).toString('hex'),
        usuario: env.usuario,
        role: 'admin',
        pw: hashPassword(env.senha),
        totp: { enc: encrypt(secret), last: step },
        criado: new Date().toISOString(),
      }
    } else {
      const found = await getUserById(ticket.u)
      if (!found) throw expired()
      if (found.totp) throw new HttpError(409, 'O 2FA deste usuário já está configurado.')
      found.totp = { enc: encrypt(secret), last: step }
      user = found
    }
  } else {
    throw expired()
  }

  await saveUser(user)
  await limitClear(attempt)
  return json({ ok: true }, 200, { 'Set-Cookie': cookieHeader(req, newSession(user.id), 28800) })
})

