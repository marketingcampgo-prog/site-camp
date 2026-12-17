import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import CotaCalculator from '@/components/CotaCalculator'
import { CtaBand } from '@/components/blocks'
import { IconWhatsapp } from '@/components/icons'
import { Faq, Head, PageHero, Section } from '@/components/ui'
import { getPublicSite } from '@/lib/db'
import { MSG_BE_APPRENTICE, MSG_HIRE } from '@/lib/content'
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo'
import { getTema, TEMAS } from '@/lib/temas'
import { whatsappLink } from '@/lib/site'

export const dynamicParams = false
export const generateStaticParams = () => TEMAS.map((t) => ({ tema: t.slug }))

type Props = { params: Promise<{ tema: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = getTema((await params).tema)
  if (!t) return {}
  return pageMetadata({ title: t.metaTitle, description: t.description, path: `/${t.slug}` })
}

export default async function TemaPage({ params }: Props) {
  const t = getTema((await params).tema)
  if (!t) notFound()
  const { config } = await getPublicSite()
  const empresa = t.publico === 'empresa'
  const wa = whatsappLink(empresa ? config.whatsappVendas : config.whatsappGeral, empresa ? MSG_HIRE : MSG_BE_APPRENTICE)
  const crumbs: [string, string][] = [['Início', '/inicio'], [empresa ? 'Contratar Jovem Aprendiz' : 'Jovem Aprendiz', empresa ? '/contratar-jovem-aprendiz' : '/jovem-aprendiz'], [t.h1, `/${t.slug}`]]
  const article = { '@context': 'https://schema.org', '@type': 'Article', headline: t.h1, description: t.description, inLanguage: 'pt-BR', mainEntityOfPage: `https://www.campgo.org.br/${t.slug}`, publisher: { '@id': 'https://www.campgo.org.br/#org' } }

  return (
    <>
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(t.faq), article]} />
      <PageHero crumbs={crumbs} title={t.h1} text={t.lead} />

      {t.calculadora && (
        <Section>
          <CotaCalculator whatsapp={wa} />
        </Section>
      )}

      <Section className={t.calculadora ? 'bg-soft' : undefined}>
        <div className="prose">
          {t.secoes.map((s) => (
            <div key={s.h} className="rv">
              <h2 className="t">{s.h}</h2>
              {s.p?.map((x) => <p key={x}>{x}</p>)}
              {s.ul && <ul>{s.ul.map((x) => <li key={x}>{x}</li>)}</ul>}
              {s.ol && <ol>{s.ol.map((x) => <li key={x}>{x}</li>)}</ol>}
            </div>
          ))}
          <p className="rellinks">
            Veja também: {t.relacionados.map(([l, h], i) => (<span key={h}>{i > 0 && ' · '}<Link href={h}><b>{l}</b></Link></span>))}
          </p>
          <p className="note">Base legal: Lei nº 10.097/2000 e CLT, arts. 428 a 433.</p>
        </div>
      </Section>

      <Section className="bg-soft">
        <Head eyebrow="Dúvidas frequentes" title="Perguntas e respostas" />
        <Faq items={t.faq} />
      </Section>

      <CtaBand
        title={empresa ? 'Quer contratar jovem aprendiz?' : 'Quer ser jovem aprendiz?'}
        text={empresa ? 'Fale com o time do CAMP Goiânia e veja como cumprir a cota sem burocracia.' : 'Fale com a equipe do CAMP Goiânia e dê o primeiro passo na sua carreira.'}
      >
        <a className="btn" href={wa} target="_blank" rel="noopener noreferrer"><IconWhatsapp width={20} height={20} /> Falar no WhatsApp</a>
      </CtaBand>
    </>
  )
}
