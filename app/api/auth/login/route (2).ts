import crypto from 'node:crypto'
import { handle, json, readJson } from '@/lib/api'
import { HttpError } from '@/lib/supabase'
import { getUserByName, listUsers } from '@/lib/db'
import {
  checkPassword, encrypt, envAdmin, fakePasswordCheck, limitCheck, limitClear, limitHit,
  newTicket, newTotpSecret, normalizeUser, otpUri, sha,
} from '@/lib/auth'

export const dynamic = 'force-dynamic'

/** Etapa 1: usuário + senha. Depois pede o código do 2FA (ou o cadastro do 2FA no primeiro acesso). */
export const POST = handle(async (req) => {
  const attempt = await limitCheck(req)
  const body = await readJson(req)
  const name = normalizeUser(body.usuario)
  const password = String(body.senha ?? '')

  const user = await getUserByName(name)
  let ok = false
  let bootstrap = false
  if (user) {
    ok = checkPassword(user.pw, password)
  } else {
    fakePasswordCheck(password)
    // Primeiro acesso: enquanto não existe nenhum usuário, vale o ADMIN_USER/ADMIN_PASSWORD da Vercel.
    const env = envAdmin()
    if (env.senha && name === env.usuario && crypto.timingSafeEqual(sha(password), sha(env.senha)) && (await listUsers()).length === 0) {
      ok = true
      bootstrap = true
    }
  }
  if (!ok) {
    await limitHit(attempt)
    throw new HttpError(401, 'Usuário ou senha incorretos.')
  }
  await limitClear(attempt)

  if (user?.totp) return json({ etapa: 'codigo', ticket: newTicket({ u: user.id, p: 'login' }) })

  const secret = newTotpSecret()
  return json({
    etapa: 'configurar',
    ticket: newTicket({ u: bootstrap ? 'env' : user!.id, n: name, p: 'setup', s: encrypt(secret) }),
    secret,
    uri: otpUri(name, secret),
  })
})
