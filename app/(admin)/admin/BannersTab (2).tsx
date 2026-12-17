'use client'

import { useState } from 'react'
import type { Banner } from '@/lib/site'
import { resizeImage, uploadImage } from './api'

interface Props {
  banners: Banner[]
  setBanners: (b: Banner[]) => void
  flash: (text: string, ok: boolean) => void
}

type Field = 'desktop' | 'mobile'

function move<T>(list: T[], i: number, d: number): T[] {
  const j = i + d
  if (j < 0 || j >= list.length) return list
  const copy = [...list]
  ;[copy[i], copy[j]] = [copy[j], copy[i]]
  return copy
}

export default function BannersTab({ banners, setBanners, flash }: Props) {
  const [busy, setBusy] = useState(false)

  const update = (i: number, patch: Partial<Banner>) => setBanners(banners.map((b, j) => (j === i ? { ...b, ...patch } : b)))

  async function upload(i: number, field: Field, file: File | undefined) {
    if (!file) return
    setBusy(true)
    flash('Enviando imagem…', true)
    try {
      const blob = await resizeImage(file, field === 'desktop' ? 1800 : 1000)
      const url = await uploadImage(blob)
      update(i, { [field]: url })
      flash('Imagem enviada. Clique em “Salvar e publicar”.', true)
    } catch (e) {
      flash((e as Error).message, false)
    } finally {
      setBusy(false)
    }
  }

  const slot = (b: Banner, i: number, field: Field) => {
    const url = b[field]
    const isDesktop = field === 'desktop'
    return (
      <div>
        <label>{isDesktop ? 'Imagem Desktop (1800×600)' : 'Imagem Celular (1000×1000) — opcional'}</label>
        <div className={`prev${isDesktop ? '' : ' m'}`}>
          {url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" /> : 'Sem imagem'}
        </div>
        <div className="bar">
          <div>
            <label className="btn o s file">
              Enviar imagem
              <input type="file" accept="image/*" hidden disabled={busy} onChange={(e) => { upload(i, field, e.target.files?.[0]); e.target.value = '' }} />
            </label>
            {url && <button type="button" className="btn d s" onClick={() => update(i, { [field]: '' })}>Remover</button>}
          </div>
        </div>
        <input type="url" placeholder="ou cole o endereço https://..." value={url} onChange={(e) => update(i, { [field]: e.target.value })} />
        {!isDesktop && <small>Sem imagem de celular, o celular mostra a imagem do desktop inteira, sem cortar.</small>}
      </div>
    )
  }

  return (
    <section>
      <div className="box top">
        <div>
          <h2>Banners do carrossel (página inicial)</h2>
          <p className="hint">
            Alinhados à largura do logotipo e ajustados a cada tela. Tamanhos ideais: <b>Desktop 1800×600 px (3:1)</b> ·{' '}
            <b>Celular 1000×1000 px (1:1)</b>. As imagens são otimizadas automaticamente. Sem imagem de celular, o desktop é usado.
          </p>
        </div>
        <button type="button" className="btn" onClick={() => setBanners([...banners, { id: Date.now(), desktop: '', mobile: '', alt: '', link: '', ativo: true }])}>
          + Novo banner
        </button>
      </div>

      {banners.length === 0 && <div className="box">Nenhum banner. Clique em “+ Novo banner”. Sem banners ativos, o carrossel não aparece no site.</div>}

      {banners.map((b, i) => (
        <div className="box" key={b.id}>
          <div className="row">
            {slot(b, i, 'desktop')}
            {slot(b, i, 'mobile')}
            <div className="full">
              <label>Texto alternativo (descreva o banner: ajuda no SEO e na acessibilidade)</label>
              <input type="text" value={b.alt} onChange={(e) => update(i, { alt: e.target.value })} />
            </div>
            <div className="full">
              <label>Link ao clicar (opcional: https://... ou /vagas-jovem-aprendiz)</label>
              <input type="text" value={b.link} onChange={(e) => update(i, { link: e.target.value })} />
            </div>
          </div>
          <div className="bar">
            <label><input type="checkbox" checked={b.ativo} onChange={(e) => update(i, { ativo: e.target.checked })} /> Banner ativo</label>
            <div>
              <button type="button" className="btn o s" aria-label="Mover para cima" onClick={() => setBanners(move(banners, i, -1))}>↑</button>
              <button type="button" className="btn o s" aria-label="Mover para baixo" onClick={() => setBanners(move(banners, i, 1))}>↓</button>
              <button type="button" className="btn d s" onClick={() => confirm('Excluir este banner?') && setBanners(banners.filter((_, j) => j !== i))}>Excluir</button>
            </div>
          </div>
        </div>
      ))}
    </section>
  )
}
