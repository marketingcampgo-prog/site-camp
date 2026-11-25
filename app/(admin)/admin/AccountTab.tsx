'use client'

import { useState } from 'react'
import { api } from './api'

export default function AccountTab() {
  const [atual, setAtual] = useState('')
  const [nova, setNova] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await api('/api/admin/password', 'POST', { atual, nova })
      setAtual(''); setNova('')
      alert('Senha alterada!')
    } catch (x) {
      alert((x as Error).message)
    }
  }

  return (
    <section>
      <div className="box">
        <h2>Alterar minha senha</h2>
        <p className="hint">Use 10 caracteres ou mais.</p>
        <form className="row" onSubmit={submit}>
          <div><label>Senha atual</label><input type="password" autoComplete="current-password" required value={atual} onChange={(e) => setAtual(e.target.value)} /></div>
          <div><label>Nova senha</label><input type="password" autoComplete="new-password" minLength={10} required value={nova} onChange={(e) => setNova(e.target.value)} /></div>
          <div className="full"><button className="btn">Alterar senha</button></div>
        </form>
      </div>
    </section>
  )
}
