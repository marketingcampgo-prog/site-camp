import { handle, json } from '@/lib/api'
import { cookieHeader, requireAuth } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export const POST = handle(async (req) => {
  await requireAuth(req, { mutating: true })
  return json({ ok: true }, 200, { 'Set-Cookie': cookieHeader(req, '', 0) })
})
