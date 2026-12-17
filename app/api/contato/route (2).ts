import crypto from 'node:crypto'
import { handle, json, readJson } from '@/lib/api'
import { clientIp } from '@/lib/auth'
import { clearAttempt, getAttempt, saveAttempt, saveLead } from '@/lib/db'
import { HttpError } from '@/lib/supabase'
import { str } from '@/lib/validate'

export const dynamic = 'force-dynamic'

const MAX_PER_HOUR = 5

/**
 * Formulário de interesse de EMPRESAS (contratar jovem aprendiz).
 * Proteções: campo-isca (honeypot), tempo mínimo de preenchimento, limite por IP e validação.
 * Não coleta dados de jovens.
 */
export const POST = handle(async (req) => {
  const b = await readJson(req)

  // Robôs preenchem o campo escondido ou enviam rápido demais: responde "ok" sem gravar.
  const tempo = Number(b.t) || 0
  if (str(b.site, 100) || (tempo && tempo < 2500)) return json({ ok: true })

  const empresa = str(b.empresa, 120)
  const nome = str(b.nome, 100)
  const email = str(b.email, 140)
  const telefone = str(b.telefone, 30).replace(/[^\d+()\-\s]/g, '')
  const mensagem = str(b.mensagem, 1000)
  const funcionarios = Number.isFinite(Number(b.funcionarios)) && b.funcionarios !== '' ? Math.max(0, Math.min(1_000_000, Math.floor(Number(b.funcionarios)))) : null
  const aprendizes = Number.isFinite(Number(b.aprendizes)) && b.aprendizes !== '' ? Math.max(0, Math.min(100_000, Math.floor(Number(b.aprendizes)))) : null

  const origem = str(b.origem, 60)
  if (!empresa && !origem.startsWith('menu')) throw new HttpError(400, 'Informe o nome da empresa.')
  if (!nome) throw new HttpError(400, 'Informe seu nome.')
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new HttpError(400, 'E-mail inválido.')
  if (telefone.replace(/\D/g, '').length < 10) throw new HttpError(400, 'Informe um telefone com DDD.')
  if (b.aceite !== true) throw new HttpError(400, 'Marque a autorização para o CAMP entrar em contato.')

  const key = 'lead:' + crypto.createHash('sha256').update(clientIp(req)).digest('hex').slice(0, 32)
  const a = await getAttempt(key)
  if (a.bloqueado_ate && new Date(a.bloqueado_ate) > new Date()) throw new HttpError(429, 'Muitos envios. Tente novamente mais tarde ou fale pelo WhatsApp.')
  const n = (a.bloqueado_ate ? 0 : a.n) + 1
  await saveAttempt({ key, n: n >= MAX_PER_HOUR ? 0 : n, bloqueado_ate: n >= MAX_PER_HOUR ? new Date(Date.now() + 3600_000).toISOString() : null })

  await saveLead({
    id: Date.now() * 1000 + Math.floor(Math.random() * 1000),
    criado: new Date().toISOString(),
    empresa, nome, email, telefone, funcionarios, aprendizes, mensagem,
    origem,
    lido: false,
  })
  return json({ ok: true })
})
