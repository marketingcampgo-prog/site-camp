import { handle, json, readJson } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import { deleteLead, listLeads, markLead } from '@/lib/db'
import { HttpError } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/** Evita "injeção de fórmula" ao abrir o CSV no Excel/Sheets. */
const cell = (v: unknown) => {
  let s = String(v ?? '').replace(/\r?\n/g, ' ')
  if (/^[=+\-@\t]/.test(s)) s = "'" + s
  return `"${s.replace(/"/g, '""')}"`
}

export const GET = handle(async (req) => {
  await requireAuth(req, { role: 'admin' })
  const leads = await listLeads()
  if (new URL(req.url).searchParams.get('format') === 'csv') {
    const head = ['Data', 'Empresa', 'Contato', 'E-mail', 'Telefone', 'Funcionários', 'Aprendizes desejados', 'Mensagem', 'Origem', 'Lido']
    const rows = leads.map((l) => [new Date(l.criado).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }), l.empresa, l.nome, l.email, l.telefone, l.funcionarios ?? '', l.aprendizes ?? '', l.mensagem, l.origem, l.lido ? 'sim' : 'não'])
    const csv = '﻿' + [head, ...rows].map((r) => r.map(cell).join(';')).join('\r\n')
    return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="contatos-empresas.csv"', 'Cache-Control': 'no-store' } })
  }
  return json({ leads })
})

export const PUT = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: 'admin' })
  const b = await readJson(req)
  if (!Number(b.id)) throw new HttpError(400, 'Contato inválido.')
  await markLead(Number(b.id), b.lido !== false)
  return json({ ok: true })
})

export const DELETE = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: 'admin' })
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) throw new HttpError(400, 'Contato inválido.')
  await deleteLead(id)
  return json({ ok: true })
})
