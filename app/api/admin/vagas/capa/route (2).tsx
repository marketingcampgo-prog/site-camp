import crypto from 'node:crypto'
import { execFile } from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { ImageResponse } from 'next/og'
import { handle, json } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import { HttpError, uploadImage } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max) : '')

/** Roda scripts/gerar_capa.py (Pillow). Devolve o PNG ou null se Python/Pillow não estiverem disponíveis. */
async function viaPython(f: Record<string, string>): Promise<Buffer | null> {
  const script = path.join(process.cwd(), 'scripts', 'gerar_capa.py')
  const out = path.join(os.tmpdir(), `capa-${crypto.randomBytes(8).toString('hex')}.png`)
  for (const bin of ['python3', 'python']) {
    const ok = await new Promise<boolean>((resolve) => {
      execFile(
        bin,
        [script, '--titulo', f.titulo, '--empresa', f.empresa, '--area', f.area, '--local', f.local, '--carga', f.carga, '--saida', out],
        { timeout: 20000 },
        (err) => resolve(!err),
      )
    })
    if (ok) {
      try {
        return await fs.readFile(out)
      } catch {
        /* tenta o próximo */
      } finally {
        fs.unlink(out).catch(() => {})
      }
    }
  }
  return null
}

/** Plano B (sem Python): mesma arte desenhada pelo próprio Next.js. */
async function viaNode(f: Record<string, string>): Promise<Buffer> {
  const chip = (t: string) =>
    t ? (
      <div style={{ display: 'flex', padding: '10px 22px', borderRadius: 26, background: '#3A6880', border: '2px solid #78A0B4', color: '#fff', fontSize: 25, marginRight: 14 }}>{t}</div>
    ) : null
  const img = new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: 'flex', flexDirection: 'column', background: '#224D63', color: '#fff', padding: '52px 64px 0 64px', position: 'relative', fontFamily: 'sans-serif' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 16, height: 630, background: '#2F7396' }} />
        <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 2 }}>CAMP</div>
        <div style={{ marginTop: 56, fontSize: 26, color: '#CFE2EC' }}>VAGA DE JOVEM APRENDIZ</div>
        <div style={{ marginTop: 14, fontSize: 70, fontWeight: 700, lineHeight: 1.1, maxWidth: 1000 }}>{f.titulo}</div>
        <div style={{ marginTop: 18, fontSize: 34, color: '#D6E3EA' }}>{f.empresa}</div>
        <div style={{ position: 'absolute', left: 64, bottom: 58, display: 'flex' }}>{chip(f.area)}{chip(f.local)}{chip(f.carga)}</div>
        <div style={{ position: 'absolute', right: 64, bottom: 70, fontSize: 25, color: '#CFE2EC' }}>campgo.org.br</div>
      </div>
    ),
    { width: 1200, height: 630 },
  )
  return Buffer.from(await img.arrayBuffer())
}

/** Gera a capa de uma vaga e a envia ao bucket público. Corpo: { titulo, empresa, area, local, carga }. */
export const POST = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: ['admin', 'vagas'] })
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>
  const f = { titulo: clean(b.titulo, 90), empresa: clean(b.empresa, 70), area: clean(b.area, 30), local: clean(b.local, 30), carga: clean(b.carga, 30) }
  if (!f.titulo) throw new HttpError(400, 'Preencha o título da vaga antes de gerar a capa.')
  let motor = 'python'
  let png = await viaPython(f)
  if (!png) {
    motor = 'node'
    png = await viaNode(f)
  }
  const url = await uploadImage(png, 'image/png', `capa-${crypto.randomBytes(10).toString('hex')}`)
  return json({ url, motor })
})
