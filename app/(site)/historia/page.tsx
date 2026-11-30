import Image from 'next/image'
import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { HistoriaCards, Pilares } from '@/components/blocks'
import { PageHero, Section, Card } from '@/components/ui'
import { IconNet } from '@/components/icons'
import { Galeria } from '@/components/prova'
import { getPublicSite } from '@/lib/db'
import { HISTORY_FACTS } from '@/lib/content'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { yearsOfHistory } from '@/lib/site'

export const metadata = pageMetadata({
  title: `História do CAMP Goiânia: ${yearsOfHistory()} anos de Jovem Aprendiz`,
  description: 'Conheça a história do CAMP Goiânia, fundado em 1973 como Círculo de Amigos do Menor Patrulheiro, pioneiro em Goiânia no primeiro emprego e na aprendizagem profissional.',
  path: '/historia',
})

export default async function Historia() {
  const years = yearsOfHistory()
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['História', '/historia']])} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['História', '/historia']]}
        title={`${years} anos trabalhando pela juventude`}
        text="Círculo de Apoio à Aprendizagem Profissional de Goiânia: pioneiros no primeiro emprego com dignidade em Goiânia."
      />
      <Section>
        <div className="split">
          <div className="rv">
            <p className="eb">Nossa história</p>
            <h2 className="t">Pioneiros no primeiro emprego com dignidade</h2>
            <p className="lead">
              Fundado em 1º de junho de 1973 como Círculo de Amigos do Menor Patrulheiro, fomos pioneiros na capital goiana
              ao abrir as portas do primeiro emprego com dignidade para centenas de jovens.
            </p>
            <Link className="btn" href="/jovem-aprendiz">Conheça o programa Jovem Aprendiz</Link>
          </div>
          <Image src="/assets/p4.jpg" alt="Jovens aprendizes do CAMP Goiânia" width={726} height={371} sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </Section>

      <section className="stats">
        <div className="w g4">
          {HISTORY_FACTS.map((f) => (
            <div key={f.l}>
              <b className="rv" data-to={f.n} data-p={f.p} data-s={f.s}>{f.p}{f.n}{f.s}</b>
              <span>{f.l}</span>
            </div>
          ))}
          <div>
            <b className="rv" data-to={years}>{years}</b>
            <span>Anos de história</span>
          </div>
        </div>
      </section>

      <Section className="bg-lav">
        <div className="g3">
          <HistoriaCards withHistory={false} />
          <Card icon={<IconNet />} color="c4" title="Parcerias">
            Articulação constante com a comunidade e o setor privado para fortalecer ações comunitárias duradouras.
          </Card>
        </div>
      </Section>

      <Pilares />
      <Galeria items={config.galeria} />
    </>
  )
}
