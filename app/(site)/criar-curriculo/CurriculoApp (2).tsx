'use client'

/* Criador de currículo — Criado por @thisisnoctra (mantenha os créditos) */

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

interface Exp { empresa: string; cargo: string; tempo: string; atividades: string }
interface Curso { instituicao: string; nome: string; status: string; data: string }

const emptyExp = (): Exp => ({ empresa: '', cargo: '', tempo: '', atividades: '' })
const emptyCurso = (): Curso => ({ instituicao: '', nome: '', status: 'Em andamento', data: '' })

interface Dados {
  nome: string; nascimento: string; idade: string; email: string; telefone: string; whatsapp: string; linkedin: string
  objetivo: string; rua: string; cidade: string; cep: string
  grau: string; instituicao: string; curso: string; turno: string; periodo: string
  bairroColegio: string; cidadeColegio: string; estadoColegio: string
  disponibilidade: string
}

const initial: Dados = {
  nome: '', nascimento: '', idade: '', email: '', telefone: '', whatsapp: '', linkedin: '', objetivo: '', rua: '', cidade: '', cep: '',
  grau: '', instituicao: '', curso: '', turno: '', periodo: '', bairroColegio: '', cidadeColegio: '', estadoColegio: '', disponibilidade: '',
}

/** Gerador de currículo: tudo acontece no navegador, nenhum dado é enviado a servidor. */
export default function CurriculoApp() {
  const [view, setView] = useState<'form' | 'resume'>('form')
  const [d, setD] = useState<Dados>(initial)
  const [exps, setExps] = useState<Exp[]>([emptyExp()])
  const [cursos, setCursos] = useState<Curso[]>([emptyCurso()])
  const [foto, setFoto] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const fotoUrl = useRef<string | null>(null)

  useEffect(() => () => { if (fotoUrl.current) URL.revokeObjectURL(fotoUrl.current) }, [])

  const set = (k: keyof Dados) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setD((p) => ({ ...p, [k]: e.target.value }))

  const grad = d.grau === 'Graduação'
  const showFormacao = d.grau !== ''

  function pickFoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    if (fotoUrl.current) URL.revokeObjectURL(fotoUrl.current)
    fotoUrl.current = URL.createObjectURL(f)
    setFoto(fotoUrl.current)
  }
  function removeFoto() {
    if (fotoUrl.current) URL.revokeObjectURL(fotoUrl.current)
    fotoUrl.current = null
    setFoto(null)
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      setView('resume')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 500)
  }

  const fmtDate = (s: string) => s.split('-').reverse().join('/')
  const expsOk = exps.filter((x) => x.empresa.trim() || x.cargo.trim())
  const cursosOk = cursos.filter((x) => x.instituicao.trim() || x.nome.trim())

  if (view === 'resume') {
    return (
      <div className="cv-wrap cv-resume-view">
        <div className="cv-toolbar no-print">
          <button type="button" className="cv-link" onClick={() => setView('form')}>← Editar dados</button>
          <button type="button" className="btn" onClick={() => window.print()}>Baixar PDF / Imprimir</button>
        </div>
        <article id="resume-document" className="cv-doc">
          <header className="cv-head">
            {foto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={foto} alt="Foto de perfil" className="cv-photo" />
            )}
            <div>
              <h1>{d.nome}</h1>
              <p className="cv-contact">
                <span>{d.email}</span><span>{d.telefone}</span><span>WhatsApp: {d.whatsapp}</span>
                {d.linkedin.trim() && <span>{d.linkedin.replace(/^https?:\/\//, '').replace(/^www\./, '')}</span>}
              </p>
              <p className="cv-contact soft">
                <span>{d.rua}, {d.cidade} - CEP: {d.cep}</span>
                <span>{d.idade} anos (Nasc: {fmtDate(d.nascimento)})</span>
              </p>
            </div>
          </header>

          {d.objetivo.trim() && (
            <section><h2>Objetivo</h2><p className="pre just">{d.objetivo}</p></section>
          )}

          {expsOk.length > 0 && (
            <section>
              <h2>Experiência Profissional</h2>
              {expsOk.map((x, i) => (
                <div className="cv-item" key={i}>
                  <h3>{x.cargo} <span>em {x.empresa}</span></h3>
                  {x.tempo && <p className="soft small">{x.tempo}</p>}
                  {x.atividades && <p className="pre small">{x.atividades}</p>}
                </div>
              ))}
            </section>
          )}

          <section>
            <h2>Grau Acadêmico: <span className="norm">{d.grau}</span></h2>
            <div className="cv-item strong">
              <h3>{d.instituicao}</h3>
              {grad && <p><b>Curso:</b> {d.curso}</p>}
              <p><b>{grad ? 'Período:' : 'Ano de Estudo:'}</b> {d.periodo}</p>
              <p className="soft small">Turno: {d.turno}</p>
              {!grad && <p className="soft small">{d.bairroColegio}, {d.cidadeColegio} - {d.estadoColegio}</p>}
            </div>
          </section>

          {cursosOk.length > 0 && (
            <section>
              <h2>Cursos Complementares</h2>
              {cursosOk.map((c, i) => (
                <div className="cv-item" key={i}>
                  <h3>› {c.nome || 'Curso não nomeado'}</h3>
                  <p className="small">
                    {c.instituicao}
                    {c.status === 'Concluído' && c.data.trim() && <> - Concluído em: {c.data}</>}
                    {c.status !== 'Concluído' && <> - <i className="blue">{c.status}</i></>}
                  </p>
                </div>
              ))}
            </section>
          )}

          <section>
            <h2>Informações Adicionais</h2>
            <ul><li><b>Disponibilidade para Início Imediato:</b> {d.disponibilidade}</li></ul>
          </section>

          <footer className="cv-foot">Currículo gerado gratuitamente em campgo.org.br · Criado por @thisisnoctra</footer>
        </article>
      </div>
    )
  }

  return (
    <div className="cv-wrap">
      <div className="cv-card no-print">
        <div className="cv-top">
          <h1>Criar currículo de jovem aprendiz grátis</h1>
          <p>Preencha os dados abaixo e gere seu currículo em PDF. Tudo é feito no seu navegador: seus dados não são enviados a ninguém.</p>
          <p className="cv-credit">Criado por <b>@thisisnoctra</b></p>
        </div>

        <form className="cv-form" onSubmit={submit}>
          <fieldset>
            <legend>Dados pessoais</legend>
            <div className="cv-photo-box">
              <div className="cv-avatar">{/* eslint-disable-next-line @next/next/no-img-element */}{foto ? <img src={foto} alt="Prévia da foto" /> : <span aria-hidden="true">👤</span>}</div>
              <div>
                <label className="cv-file">Escolher foto (opcional)<input type="file" accept="image/*" onChange={pickFoto} /></label>
                {foto && <button type="button" className="cv-del" onClick={removeFoto}>Remover</button>}
                <p className="hint">Formatos recomendados: JPG ou PNG.</p>
              </div>
            </div>
            <div className="cv-grid">
              <label className="full">Nome completo *<input required value={d.nome} onChange={set('nome')} placeholder="Digite seu nome completo" /></label>
              <label>Data de nascimento *<input required type="date" value={d.nascimento} onChange={set('nascimento')} /></label>
              <label>Idade *
                <select required value={d.idade} onChange={set('idade')}>
                  <option value="" disabled>Selecione sua idade</option>
                  {Array.from({ length: 9 }, (_, i) => 14 + i).map((n) => <option key={n} value={n}>{n} anos</option>)}
                </select>
              </label>
              <label>E-mail *<input required type="email" value={d.email} onChange={set('email')} placeholder="seuemail@exemplo.com" /></label>
              <label>Telefone de contato (com DDD) *<input required type="tel" value={d.telefone} onChange={set('telefone')} placeholder="(00) 0000-0000" /></label>
              <label>WhatsApp *<input required type="tel" value={d.whatsapp} onChange={set('whatsapp')} placeholder="(00) 90000-0000" /></label>
              <label className="full">Perfil no LinkedIn (opcional)<input type="url" value={d.linkedin} onChange={set('linkedin')} placeholder="https://linkedin.com/in/seu-perfil" /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Objetivo</legend>
            <label>Qual é o seu objetivo profissional? *
              <textarea required rows={3} value={d.objetivo} onChange={set('objetivo')} placeholder="Ex: Em busca da primeira oportunidade na área administrativa para aplicar e desenvolver minhas habilidades..." />
            </label>
          </fieldset>

          <fieldset>
            <legend>Endereço residencial</legend>
            <div className="cv-grid">
              <label className="full">Qual a rua que você mora? *<input required value={d.rua} onChange={set('rua')} placeholder="Ex: Rua das Flores, 123" /></label>
              <label>Qual a cidade? *<input required value={d.cidade} onChange={set('cidade')} placeholder="Nome da sua cidade" /></label>
              <label>Qual o CEP? *<input required value={d.cep} onChange={set('cep')} placeholder="00000-000" /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Grau acadêmico</legend>
            <label>Nível de formação *
              <select required value={d.grau} onChange={set('grau')}>
                <option value="" disabled>Selecione uma opção</option>
                <option>Ensino Fundamental</option><option>Ensino Médio</option><option>Graduação</option>
              </select>
            </label>
            {showFormacao && (
              <div className="cv-grid cv-sub">
                <label className="full">{grad ? 'Qual o nome da sua faculdade? *' : 'Qual colégio você estuda? *'}<input required value={d.instituicao} onChange={set('instituicao')} placeholder="Nome da instituição" /></label>
                {grad && <label className="full">Qual seu curso? *<input required value={d.curso} onChange={set('curso')} placeholder="Ex: Administração, Direito, Engenharia" /></label>}
                <label>Turno de estudo *
                  <select required value={d.turno} onChange={set('turno')}>
                    <option value="" disabled>Selecione o turno</option>
                    <option>Matutino</option><option>Vespertino</option><option>Noturno</option><option>Integral</option><option>EAD</option>
                  </select>
                </label>
                <label>{grad ? 'Período de estudo *' : 'Ano de estudo *'}<input required value={d.periodo} onChange={set('periodo')} placeholder={grad ? 'Ex: 5º Período' : 'Ex: 3º Ano'} /></label>
                {!grad && (
                  <>
                    <label>Bairro do colégio *<input required value={d.bairroColegio} onChange={set('bairroColegio')} placeholder="Bairro" /></label>
                    <label>Cidade *<input required value={d.cidadeColegio} onChange={set('cidadeColegio')} placeholder="Cidade" /></label>
                    <label>Estado *<input required value={d.estadoColegio} onChange={set('estadoColegio')} placeholder="Sigla (GO, SP...)" maxLength={2} /></label>
                  </>
                )}
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend>Experiência profissional</legend>
            <p className="hint">Adicione suas experiências recentes. Deixe em branco se for sua primeira oportunidade.</p>
            {exps.map((x, i) => (
              <div className="cv-block" key={i}>
                {i > 0 && <button type="button" className="cv-del x" aria-label="Remover experiência" onClick={() => setExps(exps.filter((_, j) => j !== i))}>Remover</button>}
                <div className="cv-grid">
                  <label>Empresa<input value={x.empresa} onChange={(e) => setExps(exps.map((y, j) => (j === i ? { ...y, empresa: e.target.value } : y)))} placeholder="Nome da empresa" /></label>
                  <label>Cargo<input value={x.cargo} onChange={(e) => setExps(exps.map((y, j) => (j === i ? { ...y, cargo: e.target.value } : y)))} placeholder="Seu cargo" /></label>
                  <label className="full">Tempo na empresa<input value={x.tempo} onChange={(e) => setExps(exps.map((y, j) => (j === i ? { ...y, tempo: e.target.value } : y)))} placeholder="Ex: 2 anos e 3 meses OU Jan 2021 - Dez 2023" /></label>
                  <label className="full">Atividades exercidas<textarea rows={3} value={x.atividades} onChange={(e) => setExps(exps.map((y, j) => (j === i ? { ...y, atividades: e.target.value } : y)))} placeholder="Descreva brevemente suas funções..." /></label>
                </div>
              </div>
            ))}
            <button type="button" className="cv-add" onClick={() => setExps([...exps, emptyExp()])}>+ Adicionar mais experiência</button>
          </fieldset>

          <fieldset>
            <legend>Cursos complementares</legend>
            {cursos.map((c, i) => (
              <div className="cv-block" key={i}>
                {i > 0 && <button type="button" className="cv-del x" aria-label="Remover curso" onClick={() => setCursos(cursos.filter((_, j) => j !== i))}>Remover</button>}
                <div className="cv-grid">
                  <label className="full">Instituição do curso<input value={c.instituicao} onChange={(e) => setCursos(cursos.map((y, j) => (j === i ? { ...y, instituicao: e.target.value } : y)))} placeholder="Nome da instituição ou plataforma" /></label>
                  <label className="full">Qual curso?<input value={c.nome} onChange={(e) => setCursos(cursos.map((y, j) => (j === i ? { ...y, nome: e.target.value } : y)))} placeholder="Nome do curso" /></label>
                  <label>Status
                    <select value={c.status} onChange={(e) => setCursos(cursos.map((y, j) => (j === i ? { ...y, status: e.target.value, data: e.target.value === 'Concluído' ? y.data : '' } : y)))}>
                      <option>Em andamento</option><option>Concluído</option><option>Interrompido</option>
                    </select>
                  </label>
                  {c.status === 'Concluído' && (
                    <label>Data da conclusão<input value={c.data} onChange={(e) => setCursos(cursos.map((y, j) => (j === i ? { ...y, data: e.target.value } : y)))} placeholder="Ex: Dez/2023" /></label>
                  )}
                </div>
              </div>
            ))}
            <button type="button" className="cv-add" onClick={() => setCursos([...cursos, emptyCurso()])}>+ Adicionar mais curso</button>
          </fieldset>

          <fieldset>
            <legend>Disponibilidade</legend>
            <p>Disponibilidade para início imediato? *</p>
            <div className="cv-radios">
              {['Sim', 'Não'].map((v) => (
                <label key={v}><input required type="radio" name="disp" value={v} checked={d.disponibilidade === v} onChange={set('disponibilidade')} /> {v}</label>
              ))}
            </div>
          </fieldset>

          <button className="btn cv-submit" disabled={busy}>{busy ? 'Montando currículo…' : 'Gerar currículo'}</button>
          <p className="hint tc">Depois de gerar, procure vagas na página <Link href="/vagas-jovem-aprendiz">vagas de jovem aprendiz</Link>.</p>
        </form>
      </div>
    </div>
  )
}
