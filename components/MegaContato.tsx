'use client'

import { useEffect, useRef, useState } from 'react'

/** Mini formulário do menu "Contato". Vai para a aba Contatos do painel admin. */
export default function MegaContato() {
  const [state, setState] = useState<'idle' | 'sending' | 'ok'>('idle')
  const [err, setErr] = useState('')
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
          nome: v('nome'), telefone: v('telefone'), mensagem: v('mensagem'),
          aceite: f.get('aceite') === 'on', site: v('site'), t: Date.now() - t0.current, origem: 'menu-contato',
        }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.erro || 'Não foi possível enviar. Tente pelo WhatsApp.')
      setState('ok')
    } catch (e2) {
      setErr((e2 as Error).message)
      setState('idle')
    }
  }

  if (state === 'ok') {
    return <div className="mform ok" role="status"><b>Recebemos sua mensagem!</b><span>A equipe do CAMP Goiânia vai retornar em breve.</span></div>
  }

  return (
    <form className="mform" onSubmit={submit} noValidate>
      <input name="nome" placeholder="Seu nome" aria-label="Seu nome" required maxLength={100} autoComplete="name" />
      <input name="telefone" type="tel" placeholder="Telefone com DDD" aria-label="Telefone com DDD" required maxLength={30} autoComplete="tel" />
      <textarea name="mensagem" rows={2} placeholder="Como podemos ajudar?" aria-label="Mensagem" maxLength={1000} />
      <div className="hp" aria-hidden="true"><label>Não preencha<input name="site" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="mf-ok"><input type="checkbox" name="aceite" /> Autorizo o CAMP a entrar em contato. <a href="/privacidade">Privacidade</a></label>
      {err && <p className="mf-err" role="alert">{err}</p>}
      <button className="btn nb-fill" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Enviando…' : 'Enviar mensagem'}</button>
    </form>
  )
}
