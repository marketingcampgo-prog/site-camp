import { NextResponse } from 'next/server'
import { bump } from '@/lib/db'
import { TEMAS } from '@/lib/temas'

export const dynamic = 'force-dynamic'

const STATIC = new Set(['/inicio', '/historia', '/jovem-aprendiz', '/contratar-jovem-aprendiz', '/vagas-jovem-aprendiz', '/scfv', '/melhor-idade', '/contato', '/criar-curriculo', '/blog', '/doe', '/transparencia', '/privacidade', ...TEMAS.map((t) => '/' + t.slug)])
const CLICKS = new Set(['whatsapp', 'vaga', 'pix', 'inscricao', 'empresa-form'])

/** Contador anônimo: só soma visitas por página e cliques. Não guarda IP, cookie nem identificação. */
export async function POST(req: Request) {
  try {
    const b = (await req.json()) as { p?: string; c?: string }
    if (typeof b.c === 'string' && CLICKS.has(b.c)) await bump('click:' + b.c)
    else if (typeof b.p === 'string') {
      const p = b.p.split(/[?#]/)[0].replace(/\/+$/, '') || '/inicio'
      const key = STATIC.has(p) ? p : /^\/blog\/[a-z0-9-]{1,100}$/.test(p) ? '/blog/*' : 'outras'
      await bump('pv:' + key)
    }
  } catch { /* métrica nunca deve quebrar o site */ }
  return new NextResponse(null, { status: 204 })
}
