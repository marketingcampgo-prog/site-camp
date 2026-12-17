import { handle, json, readJson } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import { HttpError } from '@/lib/supabase'
import { textoLimpo, type Achado } from '@/lib/revisao'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

interface LtMatch {
  message: string
  offset: number
  length: number
  replacements: { value: string }[]
  rule: { id: string; category?: { id?: string } }
}

const tipoDe = (m: LtMatch): Achado['tipo'] => {
  const c = `${m.rule.category?.id || ''} ${m.rule.id}`.toUpperCase()
  if (c.includes('TYPO') || c.includes('SPELL') || c.includes('MORFOLOGIK')) return 'ortografia'
  if (c.includes('PUNCT') || c.includes('WHITESPACE') || c.includes('TYPOGRAPHY')) return 'pontuação'
  if (c.includes('STYLE') || c.includes('REDUNDANCY') || c.includes('REPETITION')) return 'estilo'
  return 'gramática'
}

/**
 * Revisão gramatical com o LanguageTool (serviço público e gratuito, português do Brasil).
 * Somente o texto do artigo é enviado (sem marcação, sem dados do usuário). Se o serviço
 * estiver fora do ar, a resposta vem vazia e o editor continua com a revisão local.
 */
export const POST = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: ['admin', 'blog'] })
  const body = await readJson(req)
  const md = typeof body.texto === 'string' ? body.texto : ''
  if (md.length > 30000) throw new HttpError(400, 'Texto muito grande para revisar de uma vez (máximo 30.000 caracteres).')
  const texto = textoLimpo(md).trim()
  if (!texto) return json({ achados: [], servico: 'ok' })

  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 9000)
  try {
    const res = await fetch('https://api.languagetool.org/v2/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
      body: new URLSearchParams({ text: texto, language: 'pt-BR', enabledOnly: 'false' }),
      signal: ctrl.signal,
      cache: 'no-store',
    })
    if (!res.ok) return json({ achados: [], servico: 'indisponivel' })
    const data = (await res.json()) as { matches?: LtMatch[] }
    const achados: Achado[] = (data.matches || []).slice(0, 80).map((m) => ({
      trecho: texto.slice(m.offset, m.offset + m.length),
      sugestoes: m.replacements.slice(0, 4).map((r) => r.value),
      mensagem: m.message,
      tipo: tipoDe(m),
      contexto: texto.slice(Math.max(0, m.offset - 30), Math.min(texto.length, m.offset + m.length + 30)),
      origem: 'languagetool' as const,
    }))
    return json({ achados, servico: 'ok' })
  } catch {
    return json({ achados: [], servico: 'indisponivel' })
  } finally {
    clearTimeout(timer)
  }
})
