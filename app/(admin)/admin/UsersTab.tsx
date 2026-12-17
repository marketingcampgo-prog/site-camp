'use client'

import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

interface User { id: string; usuario: string; nome: string; role: 'admin' | 'vagas' | 'blog'; tfa: boolean; criado: string }
type Resp = { usuarios: User[] }

export default function UsersTab() {
  const [users, setUsers] = useState<User[]>([])
  const [nome, setNome] = useState('')
  const [assina, setAssina] = useState('')
  const [senha, setSenha] = useState('')
  const [role, setRole] = useState<'admin' | 'vagas' | 'blog'>('vagas')

  const run = useCallback(async (fn: () => Promise<Resp>, ok?: string) => {
    try {
      setUsers((await fn()).usuarios)
      if (ok) alert(ok)
    } catch (e) {
      alert((e as Error).message)
      try { setUsers((await api<Resp>('/api/admin/users')).usuarios) } catch { /* ignora */ }
    }
  }, [])

  useEffect(() => { run(() => api<Resp>('/api/admin/users')) }, [run])

  async function create(e: React.FormEvent) {
    e.preventDefault()
    await run(() => api<Resp>('/api/admin/users', 'POST', { usuario: nome, nome: assina, senha, role }), 'Usuário criado. Informe a senha inicial a ele: no primeiro acesso ele cadastrará o 2FA.')
    setNome(''); setAssina(''); setSenha('')
  }

  return (
    <section>
      <div className="box">
        <h2>Novo usuário</h2>
        <p className="hint"><b>Administrador</b> altera tudo. <b>Vagas</b> altera somente as vagas. <b>Blog</b> altera somente o blog e assina os posts com o “nome nos posts”. No primeiro acesso, o usuário cadastra o próprio 2FA.</p>
        <form className="row" onSubmit={create}>
          <div><label>Usuário (e-mail ou nome)</label><input type="text" required value={nome} onChange={(e) => setNome(e.target.value)} placeholder="maria@camp.org.br" /></div>
          <div>
            <label>Nome que aparece nos posts</label>
            <input type="text" value={assina} maxLength={80} onChange={(e) => setAssina(e.target.value)} placeholder="Ex.: Luiz Maximo" required={role === 'blog'} />
          </div>
          <div>
            <label>Perfil</label>
            <select value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'vagas' | 'blog')}>
              <option value="vagas">Vagas (somente vagas)</option>
              <option value="blog">Blog (somente o blog)</option>
              <option value="admin">Administrador (tudo)</option>
            </select>
          </div>
          <div><label>Senha inicial (mín. 10 caracteres)</label><input type="password" required minLength={10} autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} /></div>
          <div className="end"><button className="btn">Criar usuário</button></div>
        </form>
      </div>

      <div className="box">
        <h2>Usuários</h2>
        <table>
          <thead><tr><th>Usuário</th><th>Nome nos posts</th><th>Perfil</th><th>2FA</th><th /></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.usuario}</td>
                <td>
                  {u.nome || <span className="hint">—</span>}{' '}
                  <button type="button" className="btn o s" onClick={() => { const n = prompt('Nome que aparece nos posts deste usuário:', u.nome); if (n !== null) run(() => api<Resp>('/api/admin/users', 'PUT', { id: u.id, nome: n }), 'Nome atualizado. Vale para os próximos posts salvos por ele.') }}>Editar</button>
                </td>
                <td>
                  <select value={u.role} onChange={(e) => run(() => api<Resp>('/api/admin/users', 'PUT', { id: u.id, role: e.target.value }))}>
                    <option value="vagas">Vagas</option>
                    <option value="blog">Blog</option>
                    <option value="admin">Administrador</option>
                  </select>
                </td>
                <td><span className="tag">{u.tfa ? 'Ativo' : 'Pendente'}</span></td>
                <td className="acts">
                  <button type="button" className="btn o s" onClick={() => { const s = prompt('Nova senha (mínimo 10 caracteres):'); if (s) run(() => api<Resp>('/api/admin/users', 'PUT', { id: u.id, senha: s }), 'Senha alterada.') }}>Nova senha</button>
                  <button type="button" className="btn o s" onClick={() => confirm('Redefinir o 2FA? A pessoa cadastrará um novo aplicativo no próximo acesso.') && run(() => api<Resp>('/api/admin/users', 'PUT', { id: u.id, reset2fa: true }))}>Redefinir 2FA</button>
                  <button type="button" className="btn d s" onClick={() => confirm('Excluir este usuário?') && run(() => api<Resp>(`/api/admin/users?id=${encodeURIComponent(u.id)}`, 'DELETE'))}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
