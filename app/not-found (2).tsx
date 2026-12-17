import Link from 'next/link'
import SiteShell from '@/components/SiteShell'
import { Section } from '@/components/ui'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({ title: 'Página não encontrada | CAMP Goiânia', description: 'Página não encontrada.', path: '/404', noindex: true })

export default function NotFound() {
  return (
    <SiteShell>
    <Section className="tc">
      <h1 className="t big">Página não encontrada</h1>
      <p className="lead">O endereço que você acessou não existe. Veja as páginas principais:</p>
      <div className="acts" style={{ marginTop: 24 }}>
        <Link className="btn" href="/inicio">Ir para o início</Link>
        <Link className="btn outline" href="/vagas-jovem-aprendiz">Vagas de jovem aprendiz</Link>
        <Link className="btn outline" href="/contratar-jovem-aprendiz">Contratar jovem aprendiz</Link>
      </div>
    </Section>
    </SiteShell>
  )
}
