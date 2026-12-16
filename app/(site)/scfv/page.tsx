import Image from 'next/image'
import Link from 'next/link'
import ScfvBlock from '@/components/ScfvBlock'
import JsonLd from '@/components/JsonLd'
import { PageHero, Section } from '@/components/ui'
import { getPublicSite } from '@/lib/db'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { safeUrl, whatsappLink } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Curso Gratuito para Jovens de 15 a 17 Anos em Goiânia | SCFV',
  description: 'Inscrições abertas para o Curso Gratuito de Inserção ao Mundo do Trabalho do SCFV, no CAMP Goiânia: jovens de 15 a 17 anos do ensino público.',
  path: '/scfv',
})

export default async function Scfv() {
  const { config } = await getPublicSite()
  const form = safeUrl(config.inscricaoUrl)
  const inscricao = form || whatsappLink(config.whatsappGeral, 'Olá! Quero me inscrever no Curso Gratuito de Inserção ao Mundo do Trabalho (SCFV).')
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['SCFV', '/scfv']])} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['SCFV', '/scfv']]}
        title="Serviço de Convivência e Fortalecimento de Vínculos"
        text="Curso Gratuito de Inserção ao Mundo do Trabalho para jovens de 15 a 17 anos em Goiânia."
      />
      <Section>
        <div className="split">
          <div className="rv">
            <p className="eb">Curso gratuito</p>
            <h2 className="t">Inserção ao Mundo do Trabalho</h2>
            <p className="lead">O SCFV Paulo Henrique de Andrade oferece o Curso Gratuito de Inserção ao Mundo do Trabalho para adolescentes de 15 a 17 anos matriculados no ensino público.</p>
            <ul className="list">
              <li>Para adolescentes de 15 a 17 anos</li>
              <li>Estar matriculado no ensino público</li>
              <li>Períodos Matutino e Vespertino</li>
              <li>Inscrições online</li>
            </ul>
            <div className="acts" style={{ marginTop: 26 }}>
              <a className="btn" href="#inscricao">Inscreva-se agora →</a>
              <Link className="btn outline" href="/jovem-aprendiz">Conheça o Jovem Aprendiz</Link>
            </div>
          </div>
          <Image src="/assets/scfv.jpg" alt="Adolescentes do curso gratuito do CAMP Goiânia" width={726} height={371} priority sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </Section>
      <ScfvBlock config={config} href={inscricao} external id="inscricao" />
    </>
  )
}
