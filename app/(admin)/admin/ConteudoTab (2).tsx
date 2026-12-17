'use client'

import { useState } from 'react'
import type { Depoimento, Documento, FotoGaleria, Numero, Parceiro, SiteConfig } from '@/lib/site'
import { resizeImage, uploadImage } from './api'

type K = 'depoimentos' | 'parceiros' | 'numeros' | 'galeria' | 'documentos'

function move<T>(list: T[], i: number, d: number): T[] {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const c = [...list]
  ;[c[i], c[j]] = [c[j], c[i]]
  return c
}

export default function ConteudoTab({ config, setConfig, flash }: { config: SiteConfig; setConfig: (c: SiteConfig) => void; flash: (t: string, ok: boolean) => void }) {
  const [busy, setBusy] = useState(false)

  function setList<T extends { id: number }>(key: K, list: T[]) {
    setConfig({ ...config, [key]: list })
  }
  const patch = <T extends { id: number }>(key: K, i: number, p: Partial<T>) =>
    setList(key, (config[key] as unknown as T[]).map((x, j) => (j === i ? { ...x, ...p } : x)))
  const remove = (key: K, i: number) => {
    if (!confirm('Remover este item?')) return
    setList(key, (config[key] as unknown as { id: number }[]).filter((_, j) => j !== i))
  }

  async function photo(file: File | undefined, max: number): Promise<string | null> {
    if (!file) return null
    setBusy(true)
    flash('Enviando imagem…', true)
    try {
      const url = await uploadImage(await resizeImage(file, max))
      flash('Imagem enviada. Clique em “Salvar e publicar”.', true)
      return url
    } catch (e) {
      flash((e as Error).message, false)
      return null
    } finally {
      setBusy(false)
    }
  }

  const Bar = ({ k, i, n }: { k: K; i: number; n: number }) => (
    <div className="itembar">
      <button type="button" className="btn o s" disabled={i === 0} onClick={() => setList(k, move(config[k] as unknown as { id: number }[], i, -1))} aria-label="Subir">↑</button>
      <button type="button" className="btn o s" disabled={i === n - 1} onClick={() => setList(k, move(config[k] as unknown as { id: number }[], i, 1))} aria-label="Descer">↓</button>
      <button type="button" className="btn d s" onClick={() => remove(k, i)}>Remover</button>
    </div>
  )

  return (
    <section>
      <div className="box">
        <h2>Números do CAMP</h2>
        <p className="hint">Até 8 destaques (ex.: “53 anos”, “+10 mil jovens”). Só use números verdadeiros e comprováveis.</p>
        {config.numeros.map((n, i) => (
          <div className="item" key={n.id}>
            <div className="row">
              <div><label>Valor</label><input type="text" maxLength={20} value={n.valor} placeholder="+10 mil" onChange={(e) => patch<Numero>('numeros', i, { valor: e.target.value })} /></div>
              <div><label>Descrição</label><input type="text" maxLength={60} value={n.rotulo} placeholder="jovens atendidos" onChange={(e) => patch<Numero>('numeros', i, { rotulo: e.target.value })} /></div>
            </div>
            <Bar k="numeros" i={i} n={config.numeros.length} />
          </div>
        ))}
        {config.numeros.length < 8 && <button type="button" className="btn o" onClick={() => setList('numeros', [...config.numeros, { id: Date.now(), valor: '', rotulo: '' }])}>+ Adicionar número</button>}
      </div>

      <div className="box">
        <h2>Depoimentos</h2>
        <p className="hint">Somente depoimentos reais, com autorização de quem falou. Aparecem na home quando há ao menos um.</p>
        {config.depoimentos.map((d, i) => (
          <div className="item" key={d.id}>
            <div className="row">
              <div><label>Nome</label><input type="text" maxLength={80} value={d.nome} onChange={(e) => patch<Depoimento>('depoimentos', i, { nome: e.target.value })} /></div>
              <div><label>Quem é (ex.: ex-aprendiz, RH da empresa X)</label><input type="text" maxLength={100} value={d.papel} onChange={(e) => patch<Depoimento>('depoimentos', i, { papel: e.target.value })} /></div>
              <div className="full"><label>Depoimento</label><textarea rows={3} maxLength={600} value={d.texto} onChange={(e) => patch<Depoimento>('depoimentos', i, { texto: e.target.value })} /></div>
            </div>
            <div className="imgline">
              {d.foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={d.foto} alt="" width={56} height={56} style={{ borderRadius: '50%', objectFit: 'cover' }} />}
              <label className="btn o s" style={{ cursor: 'pointer', margin: 0 }}>Foto (opcional)<input type="file" hidden accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={async (e) => { const u = await photo(e.target.files?.[0], 400); if (u) patch<Depoimento>('depoimentos', i, { foto: u }); e.target.value = '' }} /></label>
              {d.foto && <button type="button" className="btn d s" onClick={() => patch<Depoimento>('depoimentos', i, { foto: '' })}>Tirar foto</button>}
            </div>
            <Bar k="depoimentos" i={i} n={config.depoimentos.length} />
          </div>
        ))}
        {config.depoimentos.length < 30 && <button type="button" className="btn o" onClick={() => setList('depoimentos', [...config.depoimentos, { id: Date.now(), nome: '', papel: '', texto: '', foto: '' }])}>+ Adicionar depoimento</button>}
      </div>

      <div className="box">
        <h2>Empresas parceiras</h2>
        <p className="hint">Logos aparecem em uma faixa na home. Prefira PNG com fundo transparente.</p>
        {config.parceiros.map((p, i) => (
          <div className="item" key={p.id}>
            <div className="row">
              <div><label>Nome da empresa</label><input type="text" maxLength={80} value={p.nome} onChange={(e) => patch<Parceiro>('parceiros', i, { nome: e.target.value })} /></div>
              <div><label>Site (opcional)</label><input type="url" value={p.link} placeholder="https://..." onChange={(e) => patch<Parceiro>('parceiros', i, { link: e.target.value })} /></div>
            </div>
            <div className="imgline">
              {p.logo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={p.logo} alt="" height={44} style={{ maxWidth: 140, objectFit: 'contain' }} />}
              <label className="btn o s" style={{ cursor: 'pointer', margin: 0 }}>Enviar logo<input type="file" hidden accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={async (e) => { const u = await photo(e.target.files?.[0], 600); if (u) patch<Parceiro>('parceiros', i, { logo: u }); e.target.value = '' }} /></label>
            </div>
            <Bar k="parceiros" i={i} n={config.parceiros.length} />
          </div>
        ))}
        {config.parceiros.length < 60 && <button type="button" className="btn o" onClick={() => setList('parceiros', [...config.parceiros, { id: Date.now(), nome: '', logo: '', link: '' }])}>+ Adicionar parceiro</button>}
      </div>

      <div className="box">
        <h2>Galeria de fotos</h2>
        <p className="hint">Fotos de cursos e eventos (aparecem na página História). Use fotos com autorização de imagem.</p>
        <div className="gal">
          {config.galeria.map((g, i) => (
            <div className="galitem" key={g.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.img} alt={g.alt} />
              <input type="text" maxLength={160} value={g.alt} placeholder="Descreva a foto" onChange={(e) => patch<FotoGaleria>('galeria', i, { alt: e.target.value })} />
              <Bar k="galeria" i={i} n={config.galeria.length} />
            </div>
          ))}
        </div>
        {config.galeria.length < 60 && (
          <label className="btn o" style={{ cursor: 'pointer' }}>+ Adicionar foto
            <input type="file" hidden multiple accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={async (e) => {
              const files = [...(e.target.files || [])].slice(0, 10)
              e.target.value = ''
              const added: FotoGaleria[] = []
              for (const f of files) { const u = await photo(f, 1400); if (u) added.push({ id: Date.now() + added.length, img: u, alt: '' }) }
              if (added.length) setList('galeria', [...config.galeria, ...added].slice(0, 60))
            }} />
          </label>
        )}
      </div>

      <div className="box">
        <h2>Transparência (documentos)</h2>
        <p className="hint">Relatórios, estatuto, prestação de contas. Envie o PDF para um Google Drive/site e cole o link público aqui.</p>
        {config.documentos.map((d, i) => (
          <div className="item" key={d.id}>
            <div className="row">
              <div className="full"><label>Título</label><input type="text" maxLength={140} value={d.titulo} placeholder="Relatório de atividades 2025" onChange={(e) => patch<Documento>('documentos', i, { titulo: e.target.value })} /></div>
              <div><label>Ano</label><input type="text" maxLength={10} value={d.ano} placeholder="2025" onChange={(e) => patch<Documento>('documentos', i, { ano: e.target.value })} /></div>
              <div><label>Link do documento</label><input type="url" value={d.link} placeholder="https://..." onChange={(e) => patch<Documento>('documentos', i, { link: e.target.value })} /></div>
            </div>
            <Bar k="documentos" i={i} n={config.documentos.length} />
          </div>
        ))}
        {config.documentos.length < 100 && <button type="button" className="btn o" onClick={() => setList('documentos', [...config.documentos, { id: Date.now(), titulo: '', ano: '', link: '' }])}>+ Adicionar documento</button>}
      </div>
    </section>
  )
}
