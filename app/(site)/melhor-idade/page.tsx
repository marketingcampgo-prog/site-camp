import Image from 'next/image'
import JsonLd from '@/components/JsonLd'
import { PageHero, Section } from '@/components/ui'
import { getPublicSite } from '@/lib/db'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { whatsappLink } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Melhor Idade: Oficinas para a Terceira Idade em Goiânia | CAMP',
  description: 'Oficinas de informática e culinária e ações de bem-estar para a pessoa idosa no CAMP Goiânia. Autonomia, convivência e aprendizado contínuo.',
  path: '/melhor-idade',
})

export default async function MelhorIdade() {
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['Melhor Idade', '/melhor-idade']])} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Melhor Idade', '/melhor-idade']]}
        title="Melhor Idade: iniciativas para a Terceira Idade"
        text="Oficinas práticas, autonomia e bem-estar para a pessoa idosa em Goiânia."
      />
      <Section>
        <div className="split">
          <div className="rv">
            <p className="eb">Programa</p>
            <h2 className="t">Qualidade de vida e aprendizado contínuo</h2>
            <p className="lead">Estimulamos a autonomia e o bem-estar dos idosos por meio de oficinas práticas, como informática e culinária, focando em qualidade de vida e contínuo aprendizado.</p>
            <ul className="list">
              <li>Oficinas práticas de informática e culinária</li>
              <li>Foco em qualidade de vida e autonomia</li>
              <li>Aprendizado contínuo</li>
            </ul>
            <div className="acts" style={{ marginTop: 26 }}>
              <a className="btn" href={whatsappLink(config.whatsappGeral, 'Olá! Gostaria de saber mais sobre as iniciativas para a Terceira Idade do CAMP.')} target="_blank" rel="noopener noreferrer">Fale com o CAMP →</a>
            </div>
          </div>
          <Image src="/assets/p3.jpg" alt="Participante das oficinas da Melhor Idade do CAMP Goiânia" width={689} height={518} priority sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </Section>
    </>
  )
}
