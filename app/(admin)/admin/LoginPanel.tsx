'use client'

import { useState } from 'react'
import QRCode from 'qrcode'
import { api } from './api'

type Step = 'senha' | 'codigo' | 'configurar'

interface LoginResp { etapa: 'codigo' | 'configurar'; ticket: string; secret?: string; uri?: string }

/** Login em 2 etapas: usuário + senha, depois o código do aplicativo autenticador (2FA). */
export default function LoginPanel({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<Step>('senha')
  const [usuario, setUsuario] = useState('')
  const [senha, setSenha] = useState('')
  const [codigo, setCodigo] = useState('')
  const [ticket, setTicket] = useState('')
  const [secret, setSecret] = useState('')
  const [qr, setQr] = useState('')
  const [erro, setErro] = useState('')
  const [busy, setBusy] = useState(false)

  async function submitSenha(e: React.FormEvent) {
    e.preventDefault()
    setErro(''); setBusy(true)
    try {
      const r = await api<LoginResp>('/api/auth/login', 'POST', { usuario, senha })
      setTicket(r.ticket); setSenha('')
      if (r.etapa === 'configurar' && r.uri && r.secret) {
        setSecret(r.secret)
        setQr(await QRCode.toString(r.uri, { type: 'svg', margin: 1, width: 210 }))
        setStep('configurar')
      } else {
        setStep('codigo')
      }
    } catch (x) { setErro((x as Error).message) } finally { setBusy(false) }
  }

  async function submitCodigo(e: React.FormEvent) {
    e.preventDefault()
    setErro(''); setBusy(true)
    try {
      await api('/api/auth/verify', 'POST', { ticket, codigo })
      setCodigo('')
      onDone()
    } catch (x) {
      const m = (x as Error).message
      setErro(m)
      if (/expirado/i.test(m)) setStep('senha')
    } finally { setBusy(false) }
  }

  const codeInput = (
    <input
      type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={7} required autoFocus
      value={codigo} onChange={(e) => setCodigo(e.target.value)} className="code-input" aria-label="Código de 6 dígitos"
    />
  )

  return (
    <div className="login">
      <div className="box">
        <h2>Admin do site</h2>

        {step === 'senha' && (
          <form onSubmit={submitSenha}>
            <p className="hint">Entre com seu usuário e senha.</p>
            <label htmlFor="u">Usuário</label>
            <input id="u" type="text" autoComplete="username" required value={usuario} onChange={(e) => setUsuario(e.target.value)} />
            <div className="gap" />
            <label htmlFor="pw">Senha</label>
            <input id="pw" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
            {erro && <p className="er" role="alert">{erro}</p>}
            <button className="btn block" disabled={busy}>Continuar</button>
          </form>
        )}

        {step === 'codigo' && (
          <form onSubmit={submitCodigo}>
            <p className="hint">Digite o código de 6 dígitos do seu aplicativo autenticador (Google Authenticator, Microsoft Authenticator, Authy…).</p>
            <label>Código do aplicativo</label>
            {codeInput}
            {erro && <p className="er" role="alert">{erro}</p>}
            <button className="btn block" disabled={busy}>Entrar</button>
          </form>
        )}

        {step === 'configurar' && (
          <form onSubmit={submitCodigo}>
            <p className="hint"><b>Primeiro acesso: ative a verificação em duas etapas.</b> No aplicativo autenticador, escolha “adicionar conta” e leia o QR Code abaixo.</p>
            <div className="qrbox" dangerouslySetInnerHTML={{ __html: qr }} />
            <p className="hint">Sem câmera? Digite esta chave no aplicativo: <code>{secret.replace(/(.{4})/g, '$1 ').trim()}</code></p>
            <label>Código gerado pelo aplicativo</label>
            {codeInput}
            {erro && <p className="er" role="alert">{erro}</p>}
            <button className="btn block" disabled={busy}>Ativar e entrar</button>
          </form>
        )}
      </div>
    </div>
  )
}
