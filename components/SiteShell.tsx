import type { ReactNode } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import RevealObserver from './RevealObserver'
import Metrics from './Metrics'
import AnalyticsConsent from './AnalyticsConsent'
import { IconWhatsapp } from './icons'
import JsonLd from './JsonLd'
import { getPublicSite } from '@/lib/db'
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo'
import { whatsappLink } from '@/lib/site'

/** Estrutura comum das páginas públicas: navbar, conteúdo, rodapé e dados estruturados da organização. */
export default async function SiteShell({ children }: { children: ReactNode }) {
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={[organizationJsonLd(config.instagram, config.facebook, config.telefone, config.googlePerfil), websiteJsonLd]} />
      <Navbar config={config} />
      <main id="main">{children}</main>
      <Footer config={config} />
      <aside aria-label="Atalho para WhatsApp" className="no-print">
      <a className="wafloat no-print" href={whatsappLink(config.whatsappGeral, 'Olá! Gostaria de falar com o CAMP Goiânia.')} target="_blank" rel="noopener noreferrer" aria-label="Falar com o CAMP no WhatsApp">
        <IconWhatsapp />
      </a>
      </aside>
      <RevealObserver />
      <Metrics />
      <AnalyticsConsent />
    </>
  )
}
