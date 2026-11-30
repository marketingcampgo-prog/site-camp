import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Vaga } from '@/lib/site'
import { safeUrl } from '@/lib/site'
import { IconClock, IconPin } from './icons'

export function PageHero({
  crumbs,
  title,
  text,
  children,
}: {
  crumbs: [string, string][]
  title: string
  text: string
  children?: ReactNode
}) {
  return (
    <header className="phero">
      <div className="w">
        <nav className="crumb" aria-label="Você está em">
          {crumbs.map(([name, href], i) => (
            <span key={href}>
              {i < crumbs.length - 1 ? <Link href={href}>{name}</Link> : <span aria-current="page">{name}</span>}
              {i < crumbs.length - 1 && ' / '}
            </span>
          ))}
        </nav>
        <h1>{title}</h1>
        <p>{text}</p>
        {children}
      </div>
    </header>
  )
}

export function Section({
  className = '',
  id,
  children,
}: {
  className?: string
  id?: string
  children: ReactNode
}) {
  return (
    <section className={`sec ${className}`.trim()} id={id}>
      <div className="w">{children}</div>
    </section>
  )
}

export function Head({ eyebrow, title, lead, center = true, as: Tag = 'h2' }: { eyebrow?: string; title: string; lead?: string; center?: boolean; as?: 'h1' | 'h2' }) {
  return (
    <div className={`head${center ? ' tc' : ''}`}>
      {eyebrow && <p className="eb rv">{eyebrow}</p>}
      <Tag className="t rv">{title}</Tag>
      {lead && <p className="lead rv">{lead}</p>}
    </div>
  )
}

export function Card({ icon, color, title, children }: { icon: ReactNode; color: string; title: string; children: ReactNode }) {
  return (
    <div className="card rv">
      <div className={`ic ${color}`}>{icon}</div>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  )
}

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details className="rv" key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  )
}

export function VagaCard({ v }: { v: Vaga }) {
  const url = safeUrl(v.link)
  return (
    <article className="vcard rv">
      <span className="vtag">{v.area || 'Vaga'}</span>
      <h3>{v.titulo}</h3>
      <p className="co">{v.empresa}</p>
      <ul className="vmeta">
        <li><IconPin />{v.local}</li>
        <li><IconClock />{v.carga}</li>
      </ul>
      {url ? (
        <a className="btn outline" data-track="vaga" href={url} target="_blank" rel="noopener noreferrer">Candidatar-se</a>
      ) : (
        <span className="btn outline disabled">Candidatura em breve</span>
      )}
    </article>
  )
}

export function VagasGrid({ vagas, limit }: { vagas: Vaga[]; limit?: number }) {
  const list = limit ? vagas.slice(0, limit) : vagas
  return (
    <div className="g3">
      {list.length ? (
        list.map((v) => <VagaCard key={v.id} v={v} />)
      ) : (
        <p className="empty">
          Nenhuma vaga de jovem aprendiz divulgada no momento. Volte em breve ou{' '}
          <Link href="/criar-curriculo"><b>crie seu currículo grátis</b></Link>.
        </p>
      )}
    </div>
  )
}
