import { handle, json } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import { statsSince } from '@/lib/db'

export const dynamic = 'force-dynamic'

export const GET = handle(async (req) => {
  await requireAuth(req, { role: 'admin' })
  const rows = await statsSince(30)
  const dias: Record<string, number> = {}
  const paginas: Record<string, number> = {}
  const cliques: Record<string, number> = {}
  let visitas = 0
  for (const r of rows) {
    if (r.chave.startsWith('pv:')) {
      visitas += r.n
      dias[r.dia] = (dias[r.dia] || 0) + r.n
      const k = r.chave.slice(3)
      paginas[k] = (paginas[k] || 0) + r.n
    } else if (r.chave.startsWith('click:')) {
      const k = r.chave.slice(6)
      cliques[k] = (cliques[k] || 0) + r.n
    }
  }
  const top = Object.entries(paginas).sort((a, b) => b[1] - a[1]).slice(0, 12)
  return json({ visitas, dias, top, cliques })
})
