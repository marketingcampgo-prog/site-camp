'use client'

import { useState } from 'react'
import type { Vaga } from '@/lib/site'
import { api, resizeImage, uploadImage } from './api'

const FIELDS: { key: 'empresa' | 'titulo' | 'area' | 'local' | 'carga' | 'salario' | 'link'; label: string; full?: boolean }[] = [
  { key: 'empresa', label: 'Nome da empresa' },
  { key: 'titulo', label: 'Título da vaga' },
  { key: 'area', label: 'Área (etiqueta)' },
  { key: 'local', label: 'Local' },
  { key: 'carga', label: 'Carga horária' },
  { key: 'salario', label: 'Salário / bolsa (opcional)' },
  { key: 'link', label: 'Link do botão "Candidatar-se" (https://...)', full: true },
]

function move<T>(list: T[], i: number, d: number): T[] {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const copy = [...list]
  ;[copy[i], copy[j]] = [copy[j], copy[i]]
  return copy
}

export default function VagasTab({ vagas, setVagas }: { vagas: Vaga[]; setVagas: (v: Vaga[]) => void }) {
  const [msg, setMsg] = useState('')
  async function logo(i: number, file?: File) {
    if (!file) return
    setMsg('Enviando logo…')
    try {
      const url = await uploadImage(await resizeImage(file, 400))
      update(i, { logo: url })
      setMsg('Logo enviada. Clique em “Salvar e publicar”.')
    } catch (e) {
      setMsg((e as Error).message)
    }
  }
  const [busy, setBusy] = useState<number | null>(null)
  async function gerarCapa(i: number) {
    const v = vagas[i]
    if (!v.titulo.trim()) return setMsg('Preencha o título da vaga antes de gerar a capa.')
    setBusy(v.id)
    setMsg('Gerando capa…')
    try {
      const r = await api<{ url: string; motor: string }>('/api/admin/vagas/capa', 'POST', { titulo: v.titulo, empresa: v.empresa, area: v.area, local: v.local, carga: v.carga })
      update(i, { capa: r.url })
      setMsg(`Capa gerada (${r.motor === 'python' ? 'script Python' : 'gerador interno'}). Clique em “Salvar e publicar”.`)
    } catch (e) {
      setMsg((e as Error).message)
    } finally {
      setBusy(null)
    }
  }
  const update = (i: number, patch: Partial<Vaga>) => setVagas(vagas.map((v, j) => (j === i ? { ...v, ...patch } : v)))
  return (
    <section>
      <div className="box top">
        <div>
          <h2>Vagas de Jovem Aprendiz</h2>
          <p className="hint">Vagas desmarcadas em “ativa” ficam escondidas do site.</p>
          {msg && <p className="hint">{msg}</p>}
        </div>
        <button type="button" className="btn" onClick={() => setVagas([{ id: Date.now(), empresa: '', titulo: '', area: '', local: 'Goiânia, GO', carga: '', link: '', ativa: true }, ...vagas])}>
          + Nova vaga
        </button>
      </div>
      {vagas.length === 0 && <div className="box">Nenhuma vaga cadastrada.</div>}
      {vagas.map((v, i) => (
        <div className="box" key={v.id}>
          <div className="row">
            {FIELDS.map((f) => (
              <div key={f.key} className={f.full ? 'full' : ''}>
                <label>{f.label}</label>
                <input type={f.key === 'link' ? 'url' : 'text'} value={v[f.key] || ''} onChange={(e) => update(i, { [f.key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="row">
            <div className="full">
              <label>Logo da empresa (opcional)</label>
              {v.logo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={v.logo} alt="" style={{ height: 44, display: 'block', margin: '6px 0' }} />}
              <input type="file" accept="image/*" onChange={(e) => logo(i, e.target.files?.[0])} />
              {v.logo && <button type="button" className="btn o s" onClick={() => update(i, { logo: '' })}>Remover logo</button>}
            </div>
          </div>
          <div className="row">
            <div className="full">
              <label>Capa da vaga</label>
              {v.capa && /* eslint-disable-next-line @next/next/no-img-element */ <img src={v.capa} alt={`Capa da vaga ${v.titulo}`} style={{ width: 'min(360px,100%)', borderRadius: 10, display: 'block', margin: '6px 0' }} />}
              <button type="button" className="btn s" disabled={busy === v.id} onClick={() => gerarCapa(i)}>{v.capa ? 'Gerar capa novamente' : 'Gerar capa'}</button>{' '}
              {v.capa && <button type="button" className="btn o s" onClick={() => update(i, { capa: '' })}>Remover capa</button>}
              <small>Cria a imagem automaticamente com título, empresa, área, local e carga. Preencha os campos antes.</small>
            </div>
          </div>
          <div className="bar">
            <label><input type="checkbox" checked={!!v.nova} onChange={(e) => update(i, { nova: e.target.checked })} /> Marcar como “Nova”</label>
            <label><input type="checkbox" checked={v.ativa} onChange={(e) => update(i, { ativa: e.target.checked })} /> Vaga ativa (aparece no site)</label>
            <div>
              <button type="button" className="btn o s" aria-label="Mover para cima" onClick={() => setVagas(move(vagas, i, -1))}>↑</button>
              <button type="button" className="btn o s" aria-label="Mover para baixo" onClick={() => setVagas(move(vagas, i, 1))}>↓</button>
              <button type="button" className="btn d s" onClick={() => confirm('Excluir esta vaga?') && (setVagas(vagas.filter((_, j) => j !== i)), setMsg('Vaga removida da lista. Clique em “Salvar e publicar” para ela sair do site.'))}>Excluir</button>
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}
