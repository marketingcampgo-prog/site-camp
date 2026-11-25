import { handle, json, readJson } from '@/lib/api'
import { HttpError } from '@/lib/supabase'
import { MIN_PASSWORD, checkPassword, hashPassword, requireAuth } from '@/lib/auth'
import { saveUser } from '@/lib/db'
import { str } from '@/lib/validate'

export const dynamic = 'force-dynamic'

/** Troca a própria senha. */
export const POST = handle(async (req) => {
  const { user } = await requireAuth(req, { mutating: true })
  const body = await readJson(req)
  if (!checkPassword(user.pw, String(body.atual ?? ''))) throw new HttpError(400, 'Senha atual incorreta.')
  if (str(body.nova, 100).length < MIN_PASSWORD) throw new HttpError(400, `A nova senha precisa ter ${MIN_PASSWORD} caracteres ou mais.`)
  user.pw = hashPassword(String(body.nova))
  await saveUser(user)
  return json({ ok: true })
})
