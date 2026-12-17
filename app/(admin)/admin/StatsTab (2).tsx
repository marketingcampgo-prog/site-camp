'use client'

import { useEffect, useState } from 'react'
import { api } from './api'

interface Stats { visitas: number; dias: Record<string, number>; top: [string, number][]; cliques: Record<string, number> }
const LABEL: Record<string, string> = { whatsapp: 'Cliques no WhatsApp', vaga: 'Cliques em “Candidatar-se”', pix: 'Cópias da chave Pix', inscricao: 'Cliques em inscrição', 'empresa-form': 'Formulários de empresas enviados' }

export default function StatsTab() {
  const [s, setS] = useState<Stats | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => { api<Stats>('/api/admin/stats').then(setS).catch((e) => setErr((e as Error).message)) }, [])
  if (err) return <div className="box er">{err}</div>
  if (!s) return <div className="box">Carregando…</div>

  const days: string[] = []
  for (let i = 29; i >= 0; i--) days.push(new Date(Date.now() - i * 864e5).toISOString().slice(0, 10))
  const max = Math.max(1, ...days.map((d) => s.dias[d] || 0))
  return (
    <section>
      <div className="box">
        <h2>Últimos 30 dias</h2>
        <p className="hint">Contagem anônima: somamos visitas e cliques, sem guardar IP, cookies ou dados pessoais.</p>
        <p className="big"><b>{s.visitas}</b> visualizações de página</p>
        <div className="spark" role="img" aria-label="Visitas por dia">
          {days.map((d) => <i key={d} title={`${d.slice(8)}/${d.slice(5, 7)}: ${s.dias[d] || 0}`} style={{ height: `${Math.max(4, ((s.dias[d] || 0) / max) * 100)}%` }} />)}
        </div>
      </div>
      <div className="box">
        <h2>Páginas mais vistas</h2>
        {s.top.length === 0 && <p className="hint">Ainda sem dados.</p>}
        <table className="tbl"><tbody>{s.top.map(([p, n]) => <tr key={p}><td>{p}</td><td style={{ textAlign: 'right' }}><b>{n}</b></td></tr>)}</tbody></table>
      </div>
      <div className="box">
        <h2>Ações</h2>
        {Object.keys(s.cliques).length === 0 && <p className="hint">Ainda sem dados.</p>}
        <table className="tbl"><tbody>{Object.entries(s.cliques).map(([k, n]) => <tr key={k}><td>{LABEL[k] || k}</td><td style={{ textAlign: 'right' }}><b>{n}</b></td></tr>)}</tbody></table>
      </div>
    </section>
  )
}
