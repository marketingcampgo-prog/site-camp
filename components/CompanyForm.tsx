'use client'

import { useEffect, useRef, useState } from 'react'

/** Formulário de interesse de EMPRESAS. Não coleta dados de jovens. */
export default function CompanyForm({ whatsapp, origem = 'contratar-jovem-aprendiz' }: { whatsapp: string; origem?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [err, setErr] = useState('')
  const [summary, setSummary] = useState('')
  const t0 = useRef(0)
  useEffect(() => { t0.current = Date.now() }, [])

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) || '')
    setState('sending')
    setErr('')
    try {
      const r = await fetch('/api/contato', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          empresa: v('empresa'), nome: v('nome'), email: v('email'), telefone: v('telefone'),
          funcionarios: v('funcionarios'), aprendizes: v('aprendizes'), mensagem: v('mensagem'),
          aceite: f.get('aceite') === 'on', site: v('site'), t: Date.now() - t0.current, origem,
        }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.erro || 'Não foi possível enviar. Tente pelo WhatsApp.')
      setSummary(`Olá! Sou ${v('nome')}, da empresa ${v('empresa')}. Acabei de enviar o formulário e quero contratar jovens aprendizes.`)
      setState('ok')
      try { navigator.sendBeacon?.('/api/m', new Blob([JSON.stringify({ c: 'empresa-form' })], { type: 'application/json' })) } catch { /* ignora */ }
    } catch (e2) {
      setErr((e2 as Error).message)
      setState('idle')
    }
  }

  if (state === 'ok') {
    return (
      <div className="cform ok" role="status">
        <h3>Recebemos seu contato!</h3>
        <p>A equipe do CAMP Goiânia vai retornar em breve. Se preferir agilizar, chame também no WhatsApp.</p>
        <a className="btn" href={`${whatsapp}${whatsapp.includes('?') ? '&' : '?'}text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>
      </div>
    )
  }

  return (
    <form className="cform" onSubmit={submit} noValidate>
      <div className="cf-row">
        <div><label htmlFor="cf-empresa">Empresa *</label><input id="cf-empresa" name="empresa" required maxLength={120} autoComplete="organization" /></div>
        <div><label htmlFor="cf-nome">Seu nome *</label><input id="cf-nome" name="nome" required maxLength={100} autoComplete="name" /></div>
        <div><label htmlFor="cf-tel">Telefone / WhatsApp *</label><input id="cf-tel" name="telefone" type="tel" required maxLength={30} autoComplete="tel" placeholder="(62) 90000-0000" /></div>
        <div><label htmlFor="cf-email">E-mail</label><input id="cf-email" name="email" type="email" maxLength={140} autoComplete="email" /></div>
        <div><label htmlFor="cf-func">Nº de funcionários</label><input id="cf-func" name="funcionarios" type="number" inputMode="numeric" min={0} max={1000000} /></div>
        <div><label htmlFor="cf-apr">Aprendizes que deseja contratar</label><input id="cf-apr" name="aprendizes" type="number" inputMode="numeric" min={0} max={100000} /></div>
      </div>
      <div><label htmlFor="cf-msg">Mensagem (opcional)</label><textarea id="cf-msg" name="mensagem" rows={3} maxLength={1000} /></div>
      {/* Campo-isca: invisível para pessoas, robôs costumam preencher. */}
      <div className="hp" aria-hidden="true"><label>Não preencha<input name="site" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="cf-ok"><input type="checkbox" name="aceite" /> Autorizo o CAMP Goiânia a entrar em contato sobre esta solicitação. Veja a <a href="/privacidade">política de privacidade</a>.</label>
      {err && <p className="cf-err" role="alert">{err}</p>}
      <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Enviando…' : 'Enviar contato'}</button>
    </form>
  )
}
