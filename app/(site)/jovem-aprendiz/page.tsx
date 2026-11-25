import Image from 'next/image'
import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { CtaBand } from '@/components/blocks'
import { Faq, Head, PageHero, Section } from '@/components/ui'
import { getPublicSite } from '@/lib/db'
import { FAQ_JA, MSG_BE_APPRENTICE } from '@/lib/content'
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo'
import { whatsappLink } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Como ser Jovem Aprendiz em Goiânia | Programa CAMP',
  description: 'Quer ser jovem aprendiz em Goiânia? Veja quem pode participar, como se candidatar às vagas e tire dúvidas sobre o contrato de aprendizagem com o CAMP Goiânia.',
  path: '/jovem-aprendiz',
})

export default async function JovemAprendiz() {
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([['Início', '/inicio'], ['Jovem Aprendiz', '/jovem-aprendiz']]), faqJsonLd(FAQ_JA)]} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Jovem Aprendiz', '/jovem-aprendiz']]}
        title="Como ser Jovem Aprendiz em Goiânia"
        text="Formação teórica e prática para o primeiro emprego, nos termos da Lei da Aprendizagem (Lei nº 10.097/00)."
      >
        <div className="acts">
          <Link className="btn" href="/vagas-jovem-aprendiz">Ver vagas de jovem aprendiz →</Link>
          <Link className="btn outline" href="/criar-curriculo">Criar currículo grátis</Link>
        </div>
      </PageHero>

      <Section>
        <div className="split">
          <div className="rv">
            <p className="eb">Programa Jovem Aprendiz</p>
            <h2 className="t">Seu primeiro emprego com formação</h2>
            <p className="lead">
              Pioneiro na capital, o CAMP Goiânia capacita e insere jovens como aprendizes administrativos, aliando teoria
              e prática nos termos da Lei da Aprendizagem (Lei nº 10.097/00).
            </p>
            <ul className="list">
              <li>Formação teórica e prática para o primeiro emprego</li>
              <li>Para jovens a partir de 14 anos e menores de 24</li>
              <li>Empresas parceiras em Goiânia</li>
            </ul>
            <div className="acts" style={{ marginTop: 26 }}>
              <Link className="btn" href="/vagas-jovem-aprendiz">Ver vagas abertas →</Link>
              <Link className="btn outline" href="/criar-curriculo">Criar currículo grátis</Link>
            </div>
          </div>
          <Image src="/assets/p1.jpg" alt="Jovens aprendizes estudando em grupo no CAMP Goiânia" width={752} height={519} priority sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </Section>

      <Section className="bg-soft">
        <div className="prose">
          <p className="eb">Passo a passo</p>
          <h2 className="t">Como se tornar jovem aprendiz</h2>
          <ol className="steps">
            <li><span><b>Crie seu currículo.</b> Use a <Link href="/criar-curriculo"><b>ferramenta gratuita de currículo</b></Link> do CAMP e gere um PDF em poucos minutos.</span></li>
            <li><span><b>Acompanhe as vagas.</b> Veja as <Link href="/vagas-jovem-aprendiz"><b>vagas de jovem aprendiz</b></Link> divulgadas pelas empresas parceiras e candidate-se.</span></li>
            <li><span><b>Fale com o CAMP.</b> Tire dúvidas pelo <a href={whatsappLink(config.whatsappGeral, MSG_BE_APPRENTICE)} target="_blank" rel="noopener noreferrer"><b>WhatsApp</b></a> ou na sede, no Setor Central, em Goiânia.</span></li>
          </ol>
        </div>
      </Section>

      <Section>
        <Head eyebrow="Dúvidas frequentes" title="Perguntas sobre ser jovem aprendiz" />
        <Faq items={FAQ_JA} />
        <p className="note tc">Informações de caráter geral, conforme a Lei da Aprendizagem. Em caso de dúvida, fale com o CAMP.</p>
      </Section>

      <CtaBand title="Pronto para começar sua carreira?" text="Crie seu currículo grátis e acompanhe as vagas de jovem aprendiz em Goiânia.">
        <Link className="btn" href="/criar-curriculo">Criar currículo grátis →</Link>
      </CtaBand>
    </>
  )
}
