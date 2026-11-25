import type { ReactNode } from 'react'
import Navbar from './Navbar'
import Footer from './Footer'
import RevealObserver from './RevealObserver'
import JsonLd from './JsonLd'
import { getPublicSite } from '@/lib/db'
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo'

/** Estrutura comum das páginas públicas: navbar, conteúdo, rodapé e dados estruturados da organização. */
export default async function SiteShell({ children }: { children: ReactNode }) {
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={[organizationJsonLd(config.instagram, config.facebook, config.telefone), websiteJsonLd]} />
      <Navbar config={config} />
      <main id="main">{children}</main>
      <Footer config={config} />
      <RevealObserver />
    </>
  )
}
