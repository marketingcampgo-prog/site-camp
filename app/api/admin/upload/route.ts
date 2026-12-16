import crypto from 'node:crypto'
import { handle, json } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import { HttpError, uploadImage } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/** Recebe a imagem (corpo binário) e a envia ao bucket público "banners". */
export const POST = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: ['admin', 'blog', 'vagas'] })
  const mime = (req.headers.get('content-type') || '').split(';')[0].trim()
  const buf = Buffer.from(await req.arrayBuffer())
  if (!buf.length) throw new HttpError(400, 'Nenhuma imagem recebida.')
  const url = await uploadImage(buf, mime, crypto.randomBytes(12).toString('hex'))
  return json({ url })
})
