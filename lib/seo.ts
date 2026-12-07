import type { Metadata } from 'next'
import { ADDRESS, CNPJ, FOUNDED, SITE_NAME, SITE_URL, yearsOfHistory } from './site'

const OG_IMAGE = { url: '/assets/og.jpg', width: 1200, height: 630, alt: 'CAMP Goiânia: jovem aprendiz em Goiânia' }

/** Metadados completos de uma página (title, description, canonical, Open Graph, Twitter). */
export function pageMetadata(opts: { title: string; description: string; path: string; noindex?: boolean }): Metadata {
  const noindex = opts.noindex || process.env.SITE_NOINDEX === '1'
  const { title, description, path } = opts
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    openGraph: { type: 'website', locale: 'pt_BR', siteName: SITE_NAME, title, description, url: path, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE.url] },
  }
}

export const absolute = (path: string) => `${SITE_URL}${path}`

export function organizationJsonLd(instagram: string, facebook: string, telefone: string, googlePerfil = '') {
  return {
    '@context': 'https://schema.org',
    '@type': ['NGO', 'EmploymentAgency'],
    '@id': `${SITE_URL}/#org`,
    name: SITE_NAME,
    alternateName: 'Círculo de Apoio à Aprendizagem Profissional de Goiânia',
    url: absolute('/inicio'),
    logo: absolute('/assets/icone-512.png'),
    image: absolute('/assets/og.jpg'),
    description: `Há ${yearsOfHistory()} anos o CAMP Goiânia prepara jovens para o primeiro emprego como jovem aprendiz e apoia empresas que querem contratar jovem aprendiz em Goiânia.`,
    telephone: `+55-${telefone.replace(/\D/g, '').replace(/^(\d{2})/, '$1-')}`,
    taxID: CNPJ,
    foundingDate: FOUNDED.iso,
    knowsAbout: ['jovem aprendiz', 'contratar jovem aprendiz', 'Lei da Aprendizagem', 'primeiro emprego', 'aprendizagem profissional'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${ADDRESS.street} - ${ADDRESS.neighborhood}`,
      addressLocality: ADDRESS.city,
      addressRegion: ADDRESS.state,
      postalCode: ADDRESS.zip,
      addressCountry: 'BR',
    },
    areaServed: { '@type': 'City', name: 'Goiânia' },
    sameAs: [instagram, facebook, googlePerfil].filter((u) => /^https?:\/\//.test(u)),
  }
}

export const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: absolute('/inicio'),
  inLanguage: 'pt-BR',
  publisher: { '@id': `${SITE_URL}/#org` },
}

export const breadcrumbJsonLd = (items: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absolute(path) })),
})

export const faqJsonLd = (items: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})
