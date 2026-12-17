'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Lead } from '@/lib/db'
import { api } from './api'

export default function LeadsTab({ flash }: { flash: (t: string, ok: boolean) => void }) {
  const [leads, setLeads] = useState<Lead[] | null>(null)

  const load = useCallback(async () => {
    try { setLeads((await api<{ leads: Lead[] }>('/api/admin/leads')).leads) }
    catch (e) { flash((e as Error).message, false) }
  }, [flash])
  useEffect(() => { load() }, [load])

  async function toggle(l: Lead) {
    await api('/api/admin/leads', 'PUT', { id: l.id, lido: !l.lido })
    setLeads((x) => x && x.map((y) => (y.id === l.id ? { ...y, lido: !l.lido } : y)))
  }
  async function del(l: Lead) {
    if (!confirm(`Excluir o contato de ${l.empresa || l.nome}?`)) return
    await api(`/api/admin/leads?id=${l.id}`, 'DELETE')
    setLeads((x) => x && x.filter((y) => y.id !== l.id))
  }

  const novos = leads?.filter((l) => !l.lido).length ?? 0
  return (
    <section>
      <div className="box top">
        <div>
          <h2>Contatos {novos > 0 && <span className="pill-on">{novos} novo(s)</span>}</h2>
          <p className="hint">Enviados pelo formulário “Contratar jovem aprendiz”. Contêm dados pessoais: use só para retornar o contato e exclua quando não precisar mais.</p>
        </div>
        <a className="btn o s" href="/api/admin/leads?format=csv" download>Baixar planilha (CSV)</a>
      </div>
      {leads === null && <div className="box">Carregando…</div>}
      {leads?.length === 0 && <div className="box">Nenhum contato recebido ainda.</div>}
      {leads?.map((l) => (
        <div className={`box lead${l.lido ? '' : ' new'}`} key={l.id}>
          <div className="top">
            <div>
              <b>{l.empresa || "Mensagem do menu"}</b> · {l.nome}
              <div className="hint">{new Date(l.criado).toLocaleString('pt-BR')}{l.origem && ` · ${l.origem}`}</div>
            </div>
            <div>
              <button type="button" className="btn o s" onClick={() => toggle(l)}>{l.lido ? 'Marcar como novo' : 'Marcar como lido'}</button>{' '}
              <button type="button" className="btn d s" onClick={() => del(l)}>Excluir</button>
            </div>
          </div>
          <p>
            <a href={`tel:${l.telefone.replace(/[^\d+]/g, '')}`}>{l.telefone}</a>
            {l.email && <> · <a href={`mailto:${l.email}`}>{l.email}</a></>}
            {l.funcionarios != null && <> · {l.funcionarios} funcionários</>}
            {l.aprendizes != null && <> · quer {l.aprendizes} aprendiz(es)</>}
          </p>
          {l.mensagem && <p className="msg">{l.mensagem}</p>}
        </div>
      ))}
    </section>
  )
}
