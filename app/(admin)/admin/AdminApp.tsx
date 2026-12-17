'use client'

import { useCallback, useEffect, useState } from 'react'
import type { Banner, SiteConfig, Vaga } from '@/lib/site'
import { api, ApiError, setCsrf } from './api'
import LoginPanel from './LoginPanel'
import BannersTab from './BannersTab'
import ConfigTab from './ConfigTab'
import VagasTab from './VagasTab'
import UsersTab from './UsersTab'
import AccountTab from './AccountTab'
import BlogTab from './BlogTab'
import ConteudoTab from './ConteudoTab'
import LeadsTab from './LeadsTab'
import StatsTab from './StatsTab'

type Role = 'admin' | 'vagas' | 'blog'
type TabKey = 'ban' | 'cfg' | 'con' | 'vag' | 'blog' | 'lead' | 'stat' | 'usr' | 'me'

const TAB_LABEL: Record<TabKey, string> = {
  ban: 'Banners', cfg: 'Configurações do site', con: 'Conteúdo', vag: 'Vagas', blog: 'Blog', lead: 'Contatos', stat: 'Resumo', usr: 'Usuários', me: 'Minha conta',
}

interface AdminData {
  usuario: string
  nome?: string
  role: Role
  csrf: string
  vagas: Vaga[]
  config?: SiteConfig
  banners?: Banner[]
}

export default function AdminApp() {
  const [booting, setBooting] = useState(true)
  const [data, setData] = useState<AdminData | null>(null)
  const [config, setConfig] = useState<SiteConfig | null>(null)
  const [banners, setBanners] = useState<Banner[]>([])
  const [vagas, setVagas] = useState<Vaga[]>([])
  const [tab, setTab] = useState<TabKey>('vag')
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null)
  const [saving, setSaving] = useState(false)

  const flash = useCallback((text: string, ok: boolean) => {
    setMsg({ text, ok })
    if (ok) setTimeout(() => setMsg((m) => (m?.text === text ? null : m)), 4000)
  }, [])

  const load = useCallback(async () => {
    try {
      const d = await api<AdminData>('/api/admin/data')
      setCsrf(d.csrf)
      setData(d)
      setConfig(d.config ?? null)
      setBanners(d.banners ?? [])
      setVagas(d.vagas)
      setTab(d.role === 'admin' ? 'ban' : d.role === 'blog' ? 'blog' : 'vag')
    } catch {
      setData(null)
    } finally {
      setBooting(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const isAdmin = data?.role === 'admin'

  async function save() {
    if (!data) return
    setSaving(true)
    flash('Salvando…', true)
    try {
      const body = isAdmin ? { config, banners, vagas } : { vagas }
      const r = await api<{ vagas: Vaga[]; config?: SiteConfig; banners?: Banner[] }>('/api/admin/data', 'PUT', body)
      setVagas(r.vagas)
      if (r.config) setConfig(r.config)
      if (r.banners) setBanners(r.banners)
      flash('Salvo! O site já está atualizado.', true)
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) location.reload()
      else flash((e as Error).message, false)
    } finally {
      setSaving(false)
    }
  }

  async function logout() {
    try { await api('/api/auth/logout', 'POST', {}) } catch { /* ignora */ }
    location.reload()
  }

  if (booting) return <div className="adm"><p className="adm-boot">Carregando…</p></div>
  if (!data) return <div className="adm"><LoginPanel onDone={load} /></div>

  const tabs: TabKey[] = isAdmin ? ['ban', 'cfg', 'con', 'vag', 'blog', 'lead', 'stat', 'usr', 'me'] : data.role === 'blog' ? ['blog', 'me'] : ['vag', 'me']
  const canSave = tab === 'vag' || (isAdmin && (tab === 'ban' || tab === 'cfg' || tab === 'con'))

  return (
    <div className="adm">
      <header className="adm-head">
        <h1>Admin · CAMP Goiânia</h1>
        <div>
          <span className="who">{data.nome || data.usuario} · {isAdmin ? 'Administrador' : data.role === 'blog' ? 'Blog' : 'Vagas'}</span>
          <a href="/inicio" target="_blank" rel="noopener noreferrer">Ver site ↗</a>
          <button type="button" onClick={logout}>Sair</button>
        </div>
      </header>

      <main className="adm-main">
        <div className="tabs" role="tablist">
          {tabs.map((k) => (
            <button key={k} role="tab" aria-selected={tab === k} className={`tab${tab === k ? ' on' : ''}`} onClick={() => { setTab(k); setMsg(null) }}>
              {TAB_LABEL[k]}
            </button>
          ))}
        </div>

        {tab === 'ban' && isAdmin && <BannersTab banners={banners} setBanners={setBanners} flash={flash} />}
        {tab === 'cfg' && isAdmin && config && <ConfigTab config={config} setConfig={setConfig} />}
        {tab === 'con' && isAdmin && config && <ConteudoTab config={config} setConfig={setConfig} flash={flash} />}
        {tab === 'lead' && isAdmin && <LeadsTab flash={flash} />}
        {tab === 'stat' && isAdmin && <StatsTab />}
        {tab === 'vag' && data.role !== 'blog' && <VagasTab vagas={vagas} setVagas={setVagas} />}
        {tab === 'blog' && data.role !== 'vagas' && <BlogTab usuario={data.nome || data.usuario} somenteBlog={data.role === 'blog'} flash={flash} />}
        {tab === 'usr' && isAdmin && <UsersTab />}
        {tab === 'me' && <AccountTab />}
      </main>

      {(tab === 'blog' || tab === 'lead') && msg && <div className="save"><span className={msg.ok ? 'ok' : 'er'} role="status">{msg.text}</span></div>}
      {canSave && (
        <div className="save">
          <button type="button" className="btn" onClick={save} disabled={saving}>Salvar e publicar no site</button>
          {msg && <span className={msg.ok ? 'ok' : 'er'} role="status">{msg.text}</span>}
        </div>
      )}
    </div>
  )
}
