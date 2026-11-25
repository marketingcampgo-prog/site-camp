'use client'

import type { Vaga } from '@/lib/site'

const FIELDS: { key: 'empresa' | 'titulo' | 'area' | 'local' | 'carga' | 'link'; label: string; full?: boolean }[] = [
  { key: 'empresa', label: 'Nome da empresa' },
  { key: 'titulo', label: 'Título da vaga' },
  { key: 'area', label: 'Área (etiqueta)' },
  { key: 'local', label: 'Local' },
  { key: 'carga', label: 'Carga horária' },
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
  const update = (i: number, patch: Partial<Vaga>) => setVagas(vagas.map((v, j) => (j === i ? { ...v, ...patch } : v)))
  return (
    <section>
      <div className="box top">
        <div>
          <h2>Vagas de Jovem Aprendiz</h2>
          <p className="hint">Vagas desmarcadas em “ativa” ficam escondidas do site.</p>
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
                <input type={f.key === 'link' ? 'url' : 'text'} value={v[f.key]} onChange={(e) => update(i, { [f.key]: e.target.value })} />
              </div>
            ))}
          </div>
          <div className="bar">
            <label><input type="checkbox" checked={v.ativa} onChange={(e) => update(i, { ativa: e.target.checked })} /> Vaga ativa (aparece no site)</label>
            <div>
              <button type="button" className="btn o s" aria-label="Mover para cima" onClick={() => setVagas(move(vagas, i, -1))}>↑</button>
              <button type="button" className="btn o s" aria-label="Mover para baixo" onClick={() => setVagas(move(vagas, i, 1))}>↓</button>
              <button type="button" className="btn d s" onClick={() => confirm('Excluir esta vaga?') && setVagas(vagas.filter((_, j) => j !== i))}>Excluir</button>
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}
