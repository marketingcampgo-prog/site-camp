'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Post, PostListItem } from '@/lib/posts'
import { slugify } from '@/lib/posts'
import { Markdown } from '@/lib/markdown'
import { aplicarAchado, metricas, revisarLocal, type Achado } from '@/lib/revisao'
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

export default function BlogTab({ usuario, somenteBlog = false, flash }: { usuario: string; somenteBlog?: boolean; flash: (t: string, ok: boolean) => void }) {
  const [list, setList] = useState<PostListItem[] | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [slugEdited, setSlugEdited] = useState(false)
  const [busy, setBusy] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const [painel, setPainel] = useState<'previa' | 'revisao' | 'seo'>('previa')
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState<'todos' | 'pub' | 'rasc'>('todos')
  const [sujo, setSujo] = useState(false)
  const [lt, setLt] = useState<Achado[] | null>(null)
  const [ltEstado, setLtEstado] = useState<'' | 'rodando' | 'ok' | 'indisponivel'>('')
  const [rascunhoLocal, setRascunhoLocal] = useState<string | null>(null)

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

  const set = (patch: Partial<Draft>) => { setSujo(true); setDraft((d) => (d ? { ...d, ...patch } : d)) }

  const chave = draft ? `camp_blog_rascunho_${draft.id}` : ''
  // Salva uma cópia no navegador a cada poucos segundos (proteção contra aba fechada ou queda de internet).
  useEffect(() => {
    if (!draft || !sujo) return
    const t = setTimeout(() => { try { localStorage.setItem(chave, JSON.stringify({ t: Date.now(), conteudo: draft.conteudo, titulo: draft.titulo, resumo: draft.resumo })) } catch { /* sem espaço */ } }, 4000)
    return () => clearTimeout(t)
  }, [draft, sujo, chave])
  useEffect(() => {
    if (!sujo) return
    const f = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', f)
    return () => window.removeEventListener('beforeunload', f)
  }, [sujo])
  useEffect(() => {
    if (!draft) { setRascunhoLocal(null); return }
    try {
      const raw = localStorage.getItem(`camp_blog_rascunho_${draft.id}`)
      const r = raw ? (JSON.parse(raw) as { conteudo: string }) : null
      setRascunhoLocal(r && r.conteudo && r.conteudo !== draft.conteudo ? r.conteudo : null)
    } catch { setRascunhoLocal(null) }
    setLt(null); setLtEstado('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft?.id])

  const m = useMemo(() => metricas(draft?.conteudo ?? ''), [draft?.conteudo])
  const [local, setLocal] = useState<Achado[]>([])
  useEffect(() => {
    const t = setTimeout(() => setLocal(revisarLocal(draft?.conteudo ?? '')), 500)
    return () => clearTimeout(t)
  }, [draft?.conteudo])
  const achados = useMemo(() => {
    const vistos = new Set<string>()
    return [...local, ...(lt ?? [])].filter((a) => { const k = a.trecho.toLowerCase(); if (vistos.has(k + a.contexto)) return false; vistos.add(k + a.contexto); return true })
  }, [local, lt])

  async function revisarComServico() {
    if (!draft) return
    setLtEstado('rodando')
    try {
      const r = await api<{ achados: Achado[]; servico: string }>('/api/admin/posts/revisar', 'POST', { texto: draft.conteudo })
      setLt(r.achados)
      setLtEstado(r.servico === 'ok' ? 'ok' : 'indisponivel')
    } catch (e) { flash((e as Error).message, false); setLtEstado('indisponivel') }
  }
  function aplicar(a: Achado, sug: string) {
    if (!draft) return
    const novo = aplicarAchado(draft.conteudo, a, sug)
    if (novo === null) { flash('Não consegui localizar o trecho no texto. Corrija manualmente.', false); return }
    set({ conteudo: novo })
    setLt((l) => (l ? l.filter((x) => x !== a) : l))
    setLocal((l) => l.filter((x) => x !== a))
  }
  function aplicarTodosLocais() {
    if (!draft) return
    let txt = draft.conteudo
    let n = 0
    for (const a of local) {
      if (a.sugestoes.length !== 1) continue
      const r = aplicarAchado(txt, a, a.sugestoes[0])
      if (r !== null) { txt = r; n++ }
    }
    set({ conteudo: txt })
    flash(n ? `${n} correção(ões) aplicada(s).` : 'Nada para corrigir automaticamente.', true)
  }

  function atalhos(e: React.KeyboardEvent) {
    if (!(e.ctrlKey || e.metaKey)) return
    if (e.key === 'b') { e.preventDefault(); wrap('**') }
    else if (e.key === 'i') { e.preventDefault(); wrap('*') }
    else if (e.key === 's') { e.preventDefault(); save() }
  }


  async function save(publicar?: boolean) {
    if (!draft) return
    if (publicar && !draft.titulo.trim()) return flash('Dê um título ao post antes de publicar.', false)
    setBusy(true)
    flash('Salvando…', true)
    try {
      const next = { ...draft, ...(publicar === undefined ? {} : { publicado: publicar }) }
      const { post } = await api<{ post: Post }>('/api/admin/posts', 'PUT', { post: next })
      setDraft(post)
      setSlugEdited(true)
      setSujo(false)
      try { localStorage.removeItem(`camp_blog_rascunho_${post.id}`) } catch { /* ok */ }
      setRascunhoLocal(null)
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
            <p className="hint">Escreva artigos para o site. Rascunhos não aparecem para o público.{somenteBlog && <> Seus posts são assinados como <b>{usuario}</b>.</>}</p>
          </div>
          <button type="button" className="btn" onClick={() => { setDraft(blank(usuario)); setSlugEdited(false) }}>+ Novo post</button>
        </div>
        <div className="box row">
          <div><label>Buscar</label><input type="search" value={busca} placeholder="Título, categoria ou endereço" onChange={(e) => setBusca(e.target.value)} /></div>
          <div>
            <label>Mostrar</label>
            <select value={filtro} onChange={(e) => setFiltro(e.target.value as 'todos' | 'pub' | 'rasc')}>
              <option value="todos">Todos ({list?.length ?? 0})</option>
              <option value="pub">Publicados ({list?.filter((p) => p.publicado).length ?? 0})</option>
              <option value="rasc">Rascunhos ({list?.filter((p) => !p.publicado).length ?? 0})</option>
            </select>
          </div>
        </div>
        {list === null && <div className="box">Carregando…</div>}
        {list?.length === 0 && <div className="box">Nenhum post ainda. Clique em “+ Novo post”.</div>}
        {list?.filter((p) => (filtro === 'todos' || (filtro === 'pub') === p.publicado) && `${p.titulo} ${p.categoria} ${p.slug}`.toLowerCase().includes(busca.toLowerCase())).map((p) => (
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
            <label>Autor (assinatura)</label>
            {somenteBlog
              ? <input type="text" value={usuario} readOnly />
              : <input type="text" value={draft.autor} maxLength={80} placeholder={usuario} onChange={(e) => set({ autor: e.target.value })} />}
            {somenteBlog && <p className="hint">A assinatura é o seu nome de usuário do blog.</p>}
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
          <button type="button" className="btn o s" onClick={() => linePrefix('1. ')}>1. 2. 3.</button>
          <button type="button" className="btn o s" onClick={() => linePrefix('> ')}>Citação</button>
          <button type="button" className="btn o s" onClick={() => { const u = prompt('Endereço do link (https://… ou /pagina):'); if (u) wrap('[', `](${u})`, 'texto do link') }}>Link</button>
          <label className="btn o s" style={{ cursor: 'pointer', margin: 0 }}>
            Imagem
            <input type="file" accept="image/png,image/jpeg,image/webp" hidden disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) send(f, 'inline'); e.target.value = '' }} />
          </label>
        </div>
        <textarea ref={area} rows={20} value={draft.conteudo} spellCheck lang="pt-BR" onKeyDown={atalhos} maxLength={100000} style={{ fontFamily: 'inherit', lineHeight: 1.6 }}
          onChange={(e) => set({ conteudo: e.target.value })}
          placeholder={'Escreva aqui. Linha em branco separa parágrafos.\n\n## Título de seção\nTexto com **negrito**, *itálico* e [link](/jovem-aprendiz).'} />
        <p className="hint">{m.palavras} palavras · leitura de ~{m.leitura} min · atalhos: Ctrl+B negrito, Ctrl+I itálico, Ctrl+S salvar rascunho.</p>
        {rascunhoLocal && (
          <p className="hint">Há uma cópia mais recente deste texto salva neste navegador.{' '}
            <button type="button" className="btn o s" onClick={() => { set({ conteudo: rascunhoLocal }); setRascunhoLocal(null) }}>Recuperar</button>{' '}
            <button type="button" className="btn o s" onClick={() => { try { localStorage.removeItem(chave) } catch { /* ok */ } setRascunhoLocal(null) }}>Descartar</button></p>
        )}
        <p className="hint">Dica: ligue o texto às páginas <code>/jovem-aprendiz</code> e <code>/contratar-jovem-aprendiz</code> para ajudar no Google.</p>
      </div>

      <div className="box">
        <div className="tabs" role="tablist" style={{ marginBottom: 12 }}>
          <button type="button" role="tab" aria-selected={painel === 'previa'} className={`tab${painel === 'previa' ? ' on' : ''}`} onClick={() => setPainel('previa')}>Prévia</button>
          <button type="button" role="tab" aria-selected={painel === 'revisao'} className={`tab${painel === 'revisao' ? ' on' : ''}`} onClick={() => setPainel('revisao')}>Revisão de texto{achados.length ? ` (${achados.length})` : ''}</button>
          <button type="button" role="tab" aria-selected={painel === 'seo'} className={`tab${painel === 'seo' ? ' on' : ''}`} onClick={() => setPainel('seo')}>Checklist Google</button>
        </div>

        {painel === 'previa' && (
          <article className="blogprev">
            {draft.capa && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={draft.capa} alt={draft.capa_alt} className="blogprev-capa" />)}
            <p className="hint">{draft.categoria || 'Sem categoria'} · {somenteBlog ? usuario : (draft.autor || usuario)} · {m.leitura} min de leitura</p>
            <h1>{draft.titulo || 'Título do post'}</h1>
            {draft.resumo && <p className="blogprev-resumo">{draft.resumo}</p>}
            {draft.conteudo.trim() ? <Markdown source={draft.conteudo} /> : <p className="hint">Comece a escrever para ver a prévia aqui.</p>}
          </article>
        )}

        {painel === 'revisao' && (
          <div>
            <p className="hint">Revisão automática do texto (ortografia, pontuação e gramática). Ela ajuda, mas não substitui uma leitura sua: sempre confira antes de publicar.</p>
            <div className="bar" style={{ marginBottom: 10 }}>
              <button type="button" className="btn" disabled={ltEstado === 'rodando'} onClick={revisarComServico}>{ltEstado === 'rodando' ? 'Revisando…' : 'Revisar gramática (LanguageTool)'}</button>
              <button type="button" className="btn o" onClick={aplicarTodosLocais}>Aplicar correções simples</button>
            </div>
            {ltEstado === 'ok' && <p className="hint">Revisão concluída. O texto do artigo (sem imagens nem endereços) foi enviado ao serviço gratuito LanguageTool para checagem.</p>}
            {ltEstado === 'indisponivel' && <p className="hint">O serviço de gramática não respondeu agora. A revisão local abaixo continua valendo; tente de novo em instantes.</p>}
            {achados.length === 0 && <p className="hint">Nenhum problema encontrado pela revisão local{lt ? ' e pelo LanguageTool' : ''}. 👍</p>}
            {achados.map((a, i) => (
              <div className="achado" key={`${a.origem}-${i}-${a.trecho}`}>
                <div><span className="tag">{a.tipo}</span> <b>“{a.trecho}”</b> — {a.mensagem}</div>
                <div className="hint" style={{ margin: '4px 0' }}>…{a.contexto}…</div>
                <div>
                  {a.sugestoes.map((sg) => <button type="button" key={sg} className="btn o s" onClick={() => aplicar(a, sg)}>Trocar por “{sg}”</button>)}{' '}
                  <button type="button" className="btn o s" onClick={() => { setLt((l) => (l ? l.filter((x) => x !== a) : l)); setLocal((l) => l.filter((x) => x !== a)) }}>Ignorar</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {painel === 'seo' && (
          <ul className="checks">
            {[
              [draft.titulo.length >= 30 && draft.titulo.length <= 65, `Título com 30 a 65 caracteres (agora: ${draft.titulo.length})`],
              [draft.resumo.length >= 80 && draft.resumo.length <= 170, `Resumo com 80 a 170 caracteres (agora: ${draft.resumo.length})`],
              [!!draft.capa, 'Imagem de capa definida'],
              [!draft.capa || draft.capa_alt.trim().length >= 10, 'Descrição da capa preenchida'],
              [m.palavras >= 300, `Texto com 300 palavras ou mais (agora: ${m.palavras})`],
              [m.h2 >= 2, `Pelo menos 2 títulos de seção “##” (agora: ${m.h2})`],
              [m.linksInternos >= 1, `Pelo menos 1 link para páginas do site (agora: ${m.linksInternos})`],
              [!!draft.categoria.trim(), 'Categoria definida'],
              [m.mediaPalavrasPorFrase <= 25, `Frases curtas (média de ${m.mediaPalavrasPorFrase} palavras; ideal até 25)`],
              [/jovem aprendiz/i.test(`${draft.titulo} ${draft.resumo} ${draft.conteudo}`), 'Menciona “jovem aprendiz” (palavra-chave do CAMP)'],
            ].map(([ok, t], i) => <li key={i} className={ok ? 'ok' : 'no'}>{ok ? '✔' : '○'} {t as string}</li>)}
          </ul>
        )}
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
