import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Vaga } from '@/lib/site'
import { vagaHref } from '@/lib/site'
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

/** Destaca palavras marcadas com [[...]] em cor de destaque. */
export function rich(text: string): ReactNode {
  return text.split(/(\[\[.*?\]\])/g).map((part, i) =>
    part.startsWith('[[') ? <em key={i}>{part.slice(2, -2)}</em> : part,
  )
}

export function Head({ eyebrow, title, lead, center = true, as: Tag = 'h2' }: { eyebrow?: string; title: string; lead?: string; center?: boolean; as?: 'h1' | 'h2' }) {
  return (
    <div className={`head${center ? ' tc' : ''}`}>
      {eyebrow && <p className="eb rv">{eyebrow}</p>}
      <Tag className="t rv">{rich(title)}</Tag>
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

export function VagaCard({ v, whatsapp }: { v: Vaga; whatsapp: string }) {
  const url = vagaHref(v, whatsapp)
  return (
    <article className="vcard rv">
      {v.capa && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="vcapa" src={v.capa} alt={`Vaga: ${v.titulo} — ${v.empresa}`} width={1200} height={630} loading="lazy" decoding="async" />
      )}
      <div className="vtop">
        <span className="vtag">{v.area || 'Vaga'}</span>
        {v.nova && <span className="vnew">Nova</span>}
      </div>
      <div className="vco">
        {v.logo && /* eslint-disable-next-line @next/next/no-img-element */ <img className="vlogo" src={v.logo} alt="" width={44} height={44} loading="lazy" />}
        <div>
          <h3>{v.titulo}</h3>
          <p className="co">{v.empresa}</p>
        </div>
      </div>
      <ul className="vmeta">
        <li><IconPin />{v.local}</li>
        <li><IconClock />{v.carga}</li>
        {v.salario && <li className="vpay"><b>R$</b>{v.salario}</li>}
      </ul>
      {url ? (
        <a className="btn outline" data-track="vaga" href={url} target="_blank" rel="noopener noreferrer">Candidatar-se</a>
      ) : (
        <span className="btn outline disabled">Candidatura em breve</span>
      )}
    </article>
  )
}

export function VagasGrid({ vagas, limit, whatsapp }: { vagas: Vaga[]; limit?: number; whatsapp: string }) {
  const list = limit ? vagas.slice(0, limit) : vagas
  return (
    <div className="g3">
      {list.length ? (
        list.map((v) => <VagaCard key={v.id} v={v} whatsapp={whatsapp} />)
      ) : (
        <p className="empty">
          Nenhuma vaga de jovem aprendiz divulgada no momento. Volte em breve ou{' '}
          <Link href="/criar-curriculo"><b>crie seu currículo grátis</b></Link>.
        </p>
      )}
    </div>
  )
}
