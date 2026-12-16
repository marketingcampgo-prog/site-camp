import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { PageHero, Section, VagasGrid } from '@/components/ui'
import { FotoBanda } from '@/components/blocks'
import { getPublicSite } from '@/lib/db'
import { absolute, breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { whatsappLink } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Vagas de Jovem Aprendiz em Goiânia | CAMP Goiânia',
  description: 'Veja as vagas de jovem aprendiz abertas em Goiânia, divulgadas por empresas parceiras do CAMP. Crie seu currículo grátis e candidate-se.',
  path: '/vagas-jovem-aprendiz',
})

export default async function Vagas() {
  const { config, vagas } = await getPublicSite()
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Vagas de jovem aprendiz em Goiânia',
    itemListElement: vagas.map((v, i) => ({ '@type': 'ListItem', position: i + 1, name: `${v.titulo} - ${v.empresa}`, url: absolute('/vagas-jovem-aprendiz') })),
  }
  const postings = vagas.map((v) => ({
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: v.titulo,
    description: `Vaga de jovem aprendiz${v.area ? ` na área ${v.area}` : ''} em ${v.local || 'Goiânia, GO'}, divulgada pelo CAMP Goiânia.${v.carga ? ` Carga horária: ${v.carga}.` : ''}`,
    employmentType: 'PART_TIME',
    hiringOrganization: { '@type': 'Organization', name: v.empresa || 'Empresa parceira do CAMP Goiânia' },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Goiânia', addressRegion: 'GO', addressCountry: 'BR' } },
    directApply: false,
    url: absolute('/vagas-jovem-aprendiz'),
  }))
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([['Início', '/inicio'], ['Vagas de Jovem Aprendiz', '/vagas-jovem-aprendiz']]), ...(vagas.length ? [itemList] : []), ...postings]} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Vagas de Jovem Aprendiz', '/vagas-jovem-aprendiz']]}
        title="Vagas de Jovem Aprendiz em Goiânia"
        text="Confira as vagas de jovem aprendiz anunciadas pelas empresas parceiras do CAMP Goiânia."
      />
      <Section className="bg-mint">
        <h2 className="sr-only">Vagas abertas</h2>
        <VagasGrid vagas={vagas} whatsapp={config.whatsappVagas} />
        <p className="note">
          Ainda não tem currículo? <Link href="/criar-curriculo"><b>Crie o seu gratuitamente</b></Link>. Quer entender o programa? Veja{' '}
          <Link href="/jovem-aprendiz"><b>como ser jovem aprendiz</b></Link>.
        </p>
      </Section>
      <FotoBanda
        img="/assets/p1.jpg"
        alt="Jovens aprendizes estudando em grupo no CAMP Goiânia"
        eyebrow="Primeiro emprego"
        title="Sua carreira começa com formação e acolhimento"
        text="Crie seu currículo grátis e acompanhe as vagas de jovem aprendiz das empresas parceiras do CAMP Goiânia."
        href="/criar-curriculo"
        cta="Criar currículo grátis"
      />
      <Section>
        <div className="prose">
          <h2>Como se candidatar a uma vaga de jovem aprendiz</h2>
          <ol className="steps">
            <li><span>Crie seu currículo grátis na página <Link href="/criar-curriculo"><b>Criar currículo</b></Link>.</span></li>
            <li><span>Escolha a vaga e clique em <b>Candidatar-se</b>.</span></li>
            <li><span>Tire dúvidas com o CAMP pelo <a href={whatsappLink(config.whatsappVagas, 'Olá! Tenho dúvidas sobre as vagas de jovem aprendiz.')} target="_blank" rel="noopener noreferrer"><b>WhatsApp</b></a>.</span></li>
          </ol>
        </div>
        {config.canalWhatsapp && (
          <div className="chan rv">
            <p><b>Receba avisos de vagas novas no WhatsApp.</b> Entre no canal do CAMP e não perca nenhuma oportunidade.</p>
            <a className="btn wa" href={config.canalWhatsapp} target="_blank" rel="noopener noreferrer">Entrar no canal</a>
          </div>
        )}
      </Section>
    </>
  )
}
