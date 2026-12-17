'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Post, PostListItem } from '@/lib/posts'
import { slugify } from '@/lib/posts'
import { api, resizeImage, uploadImage } from './api'

type Draft = Omit<Post, 'atualizado' | 'leitura'>

const blank = (autor: string): Draft => ({
  id: Date.now(), slug: '', titulo: '', resumo: '', conteudo: '', capa: '', capa_alt: '', categoria: '',
  autor, publicado: false, publicado_em: null, seo_titulo: '', seo_descricao: '',
})

const toLocal = (iso: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

export default function BlogTab({ usuario, flash }: { usuario: string; flash: (t: string, ok: boolean) => void }) {
  const [list, setList] = useState<PostListItem[] | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [slugEdited, setSlugEdited] = useState(false)
  const [busy, setBusy] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)

  const refresh = useCallback(async () => {
    try { setList((await api<{ posts: PostListItem[] }>('/api/admin/posts')).posts) }
    catch (e) { flash((e as Error).message, false) }
  }, [flash])
  useEffect(() => { refresh() }, [refresh])

  async function open(id: number) {
    try {
      const { post } = await api<{ post: Post }>(`/api/admin/posts?id=${id}`)
      setDraft(post)
      setSlugEdited(true)
    } catch (e) { flash((e as Error).message, false) }
  }

  const set = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d))

  async function save(publicar?: boolean) {
    if (!draft) return
    setBusy(true)
    flash('Salvando…', true)
    try {
      const next = { ...draft, ...(publicar === undefined ? {} : { publicado: publicar }) }
      const { post } = await api<{ post: Post }>('/api/admin/posts', 'PUT', { post: next })
      setDraft(post)
      setSlugEdited(true)
      flash(post.publicado ? 'Post salvo e publicado no site!' : 'Rascunho salvo (não aparece no site).', true)
      refresh()
    } catch (e) { flash((e as Error).message, false) }
    finally { setBusy(false) }
  }

  async function remove() {
    if (!draft || !confirm('Excluir este post definitivamente?')) return
    try {
      await api(`/api/admin/posts?id=${draft.id}`, 'DELETE')
      setDraft(null)
      flash('Post excluído.', true)
      refresh()
    } catch (e) { flash((e as Error).message, false) }
  }

  async function send(file: File, target: 'capa' | 'inline') {
    setBusy(true)
    flash('Enviando imagem…', true)
    try {
      const url = await uploadImage(await resizeImage(file, target === 'capa' ? 1600 : 1200))
      if (target === 'capa') set({ capa: url })
      else {
        const ta = area.current
        const at = ta ? ta.selectionStart : (draft?.conteudo.length ?? 0)
        const text = draft?.conteudo ?? ''
        set({ conteudo: `${text.slice(0, at)}\n\n![descreva a imagem](${url})\n\n${text.slice(at)}` })
      }
      flash('Imagem enviada.', true)
    } catch (e) { flash((e as Error).message, false) }
    finally { setBusy(false) }
  }

  function wrap(before: string, after = before, ph = 'texto') {
    const ta = area.current
    if (!ta || !draft) return
    const { selectionStart: s, selectionEnd: e } = ta
    const sel = draft.conteudo.slice(s, e) || ph
    set({ conteudo: draft.conteudo.slice(0, s) + before + sel + after + draft.conteudo.slice(e) })
    setTimeout(() => ta.focus(), 0)
  }
  function linePrefix(prefix: string) {
    const ta = area.current
    if (!ta || !draft) return
    const s = ta.selectionStart
    const start = draft.conteudo.lastIndexOf('\n', s - 1) + 1
    set({ conteudo: draft.conteudo.slice(0, start) + prefix + draft.conteudo.slice(start) })
    setTimeout(() => ta.focus(), 0)
  }

  if (!draft) {
    return (
      <section>
        <div className="box top">
          <div>
            <h2>Blog</h2>
            <p className="hint">Escreva artigos para o site. Rascunhos não aparecem para o público.</p>
          </div>
          <button type="button" className="btn" onClick={() => { setDraft(blank(usuario)); setSlugEdited(false) }}>+ Novo post</button>
        </div>
        {list === null && <div className="box">Carregando…</div>}
        {list?.length === 0 && <div className="box">Nenhum post ainda. Clique em “+ Novo post”.</div>}
        {list?.map((p) => (
          <div className="box postrow" key={p.id}>
            <div>
              <b>{p.titulo}</b>
              <div className="hint">
                {p.publicado ? <span className="pill-on">Publicado</span> : <span className="pill-off">Rascunho</span>}
                {p.categoria && ` · ${p.categoria}`} · /blog/{p.slug}
              </div>
            </div>
            <div>
              {p.publicado && <a className="btn o s" href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer">Ver</a>}{' '}
              <button type="button" className="btn s" onClick={() => open(p.id)}>Editar</button>
            </div>
          </div>
        ))}
      </section>
    )
  }

  return (
    <section>
      <div className="box top">
        <h2>{draft.titulo || 'Novo post'}</h2>
        <button type="button" className="btn o s" onClick={() => { setDraft(null); refresh() }}>← Voltar à lista</button>
      </div>

      <div className="box">
        <div className="row">
          <div className="full">
            <label>Título</label>
            <input type="text" value={draft.titulo} maxLength={160}
              onChange={(e) => set({ titulo: e.target.value, ...(slugEdited ? {} : { slug: slugify(e.target.value) }) })} />
          </div>
          <div>
            <label>Endereço do post (slug)</label>
            <input type="text" value={draft.slug} onChange={(e) => { setSlugEdited(true); set({ slug: slugify(e.target.value) }) }} />
            <p className="hint">Fica assim: /blog/{draft.slug || 'endereco-do-post'}</p>
          </div>
          <div>
            <label>Categoria</label>
            <input type="text" value={draft.categoria} maxLength={40} placeholder="Ex.: Primeiro emprego" onChange={(e) => set({ categoria: e.target.value })} />
          </div>
          <div>
            <label>Autor</label>
            <input type="text" value={draft.autor} maxLength={80} onChange={(e) => set({ autor: e.target.value })} />
          </div>
          <div>
            <label>Data de publicação</label>
            <input type="datetime-local" value={toLocal(draft.publicado_em)} onChange={(e) => set({ publicado_em: e.target.value ? new Date(e.target.value).toISOString() : null })} />
            <p className="hint">Data futura = agendado (só aparece quando chegar a hora).</p>
          </div>
          <div className="full">
            <label>Resumo (aparece nos cartões e no Google)</label>
            <textarea rows={2} maxLength={320} value={draft.resumo} onChange={(e) => set({ resumo: e.target.value })} />
          </div>
        </div>
      </div>

      <div className="box">
        <label>Imagem de capa</label>
        {draft.capa && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={draft.capa} alt="" style={{ maxWidth: 360, width: '100%', borderRadius: 12, display: 'block', margin: '8px 0' }} />
        )}
        <input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) send(f, 'capa'); e.target.value = '' }} />
        {draft.capa && <button type="button" className="btn d s" style={{ marginLeft: 8 }} onClick={() => set({ capa: '', capa_alt: '' })}>Remover</button>}
        <label style={{ marginTop: 12 }}>Descrição da capa (acessibilidade e SEO)</label>
        <input type="text" value={draft.capa_alt} maxLength={200} onChange={(e) => set({ capa_alt: e.target.value })} />
      </div>

      <div className="box">
        <label>Conteúdo</label>
        <div className="mdbar">
          <button type="button" className="btn o s" onClick={() => linePrefix('## ')}>Título</button>
          <button type="button" className="btn o s" onClick={() => linePrefix('### ')}>Subtítulo</button>
          <button type="button" className="btn o s" onClick={() => wrap('**')}><b>N</b></button>
          <button type="button" className="btn o s" onClick={() => wrap('*')}><i>I</i></button>
          <button type="button" className="btn o s" onClick={() => linePrefix('- ')}>Lista</button>
          <button type="button" className="btn o s" onClick={() => linePrefix('> ')}>Citação</button>
          <button type="button" className="btn o s" onClick={() => { const u = prompt('Endereço do link (https://… ou /pagina):'); if (u) wrap('[', `](${u})`, 'texto do link') }}>Link</button>
          <label className="btn o s" style={{ cursor: 'pointer', margin: 0 }}>
            Imagem
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) send(f, 'inline'); e.target.value = '' }} />
          </label>
        </div>
        <textarea ref={area} rows={18} value={draft.conteudo} maxLength={100000} style={{ fontFamily: 'inherit', lineHeight: 1.6 }}
          onChange={(e) => set({ conteudo: e.target.value })}
          placeholder={'Escreva aqui. Linha em branco separa parágrafos.\n\n## Título de seção\nTexto com **negrito**, *itálico* e [link](/jovem-aprendiz).'} />
        <p className="hint">Dica: ligue o texto às páginas <code>/jovem-aprendiz</code> e <code>/contratar-jovem-aprendiz</code> para ajudar no Google.</p>
      </div>

      <details className="box">
        <summary><b>SEO (opcional)</b></summary>
        <div className="row" style={{ marginTop: 12 }}>
          <div className="full">
            <label>Título para o Google (até 70 caracteres)</label>
            <input type="text" maxLength={70} value={draft.seo_titulo} placeholder={draft.titulo} onChange={(e) => set({ seo_titulo: e.target.value })} />
          </div>
          <div className="full">
            <label>Descrição para o Google (até 170 caracteres)</label>
            <textarea rows={2} maxLength={170} value={draft.seo_descricao} placeholder={draft.resumo} onChange={(e) => set({ seo_descricao: e.target.value })} />
          </div>
        </div>
      </details>

      <div className="box bar">
        <span className="hint">{draft.publicado ? 'Status: publicado' : 'Status: rascunho'}</span>
        <div>
          <button type="button" className="btn d s" onClick={remove}>Excluir</button>{' '}
          <button type="button" className="btn o" disabled={busy} onClick={() => save(false)}>Salvar rascunho</button>{' '}
          <button type="button" className="btn" disabled={busy} onClick={() => save(true)}>{draft.publicado ? 'Atualizar post' : 'Publicar'}</button>
        </div>
      </div>
    </section>
  )
}
