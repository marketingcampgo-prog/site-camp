import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { ComoFunciona, CtaBand, FotoBanda } from '@/components/blocks'
import CompanyForm from '@/components/CompanyForm'
import { Card, Faq, Head, PageHero, Section } from '@/components/ui'
import { IconBars, IconCase, IconDoc, IconPeople, IconShield, IconStar, IconWhatsapp } from '@/components/icons'
import { getPublicSite } from '@/lib/db'
import { FAQ_HIRE, MSG_HIRE } from '@/lib/content'
import { breadcrumbJsonLd, faqJsonLd, pageMetadata } from '@/lib/seo'
import { whatsappLink } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Contratar Jovem Aprendiz em Goiânia: Benefícios e Cota | CAMP',
  description: 'Quer contratar jovem aprendiz em Goiânia? Conheça a cota de 5% a 15%, o FGTS de 2% e os benefícios da Lei da Aprendizagem com o apoio do CAMP.',
  path: '/contratar-jovem-aprendiz',
})

export default async function ContratarJovemAprendiz() {
  const { config } = await getPublicSite()
  const wa = whatsappLink(config.whatsappVendas, MSG_HIRE)
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([['Início', '/inicio'], ['Contratar Jovem Aprendiz', '/contratar-jovem-aprendiz']]), faqJsonLd(FAQ_HIRE)]} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Contratar Jovem Aprendiz', '/contratar-jovem-aprendiz']]}
        title="Contratar jovem aprendiz em Goiânia: benefícios e cota"
        text="Cumpra a Lei da Aprendizagem, forme novos talentos e gere impacto social com o apoio do CAMP Goiânia."
      >
        <div className="acts">
          <a className="btn" href={wa} target="_blank" rel="noopener noreferrer"><IconWhatsapp width={20} height={20} /> Falar no WhatsApp</a>
          <a className="btn outline" href="#cota">Como funciona a cota</a>
        </div>
      </PageHero>

      <Section>
        <Head eyebrow="Por que contratar" title="Vantagens de [[contratar jovem aprendiz]]" />
        <div className="g3">
          <Card icon={<IconShield />} color="c1" title="Cumpra a cota legal">Empresas de médio e grande porte devem contratar aprendizes entre 5% e 15% das funções que exigem formação profissional (CLT, art. 429).</Card>
          <Card icon={<IconCase />} color="c4" title="FGTS reduzido">A alíquota de FGTS do contrato de aprendizagem é de 2%, menor que a dos demais contratos.</Card>
          <Card icon={<IconDoc />} color="c3" title="Contrato com prazo definido">Duração de até 2 anos, com encerramento previsto, sem aviso prévio ou multa de 40% do FGTS ao término do prazo.</Card>
          <Card icon={<IconBars />} color="c5" title="Formação sob medida">O jovem aprende a teoria e pratica na rotina da sua empresa, desenvolvendo as habilidades que o seu negócio precisa.</Card>
          <Card icon={<IconStar />} color="c2" title="Renovação de talentos">Uma porta para identificar novos talentos e, se fizer sentido, efetivar quem se destaca.</Card>
          <Card icon={<IconPeople />} color="c1" title="Responsabilidade social">Impacto direto em jovens e famílias de Goiânia, fortalecendo a imagem da sua empresa na comunidade.</Card>
        </div>
        <p className="note tc">As informações têm caráter geral e podem variar conforme o porte e a atividade da empresa. Consulte seu setor jurídico ou contábil.</p>
      </Section>

      <Section className="bg-soft">
        <div className="prose" id="cota">
          <p className="eb">Lei da Aprendizagem</p>
          <h2 className="t">Cota de aprendizes: quantos jovens aprendizes contratar?</h2>
          <p>A Lei da Aprendizagem (Lei nº 10.097/2000) e a CLT (art. 429) determinam que empresas de médio e grande porte contratem jovens aprendizes em número equivalente a, no mínimo, 5% e, no máximo, 15% dos trabalhadores cujas funções demandem formação profissional.</p>
          <p>Microempresas e empresas de pequeno porte não são obrigadas a contratar, mas podem aderir ao programa e aproveitar os benefícios. Contratar jovem aprendiz também é uma forma de formar profissionais alinhados à realidade da sua empresa.</p>
          <p>Veja também <Link href="/jovem-aprendiz"><b>como funciona o programa Jovem Aprendiz</b></Link> e as <Link href="/vagas-jovem-aprendiz"><b>vagas já divulgadas</b></Link> pelas empresas parceiras do CAMP Goiânia.</p>
        </div>
      </Section>

      <ComoFunciona
        eyebrow="Como funciona"
        title="Contratar jovem aprendiz em [[3 passos]]"
        steps={[
          { t: 'Fale com o CAMP', p: 'Envie o formulário ou chame no WhatsApp e conte quantos aprendizes a sua empresa precisa.' },
          { t: 'Seleção e formação', p: 'O CAMP Goiânia apoia a seleção dos jovens e a formação teórica, nos termos da Lei da Aprendizagem.' },
          { t: 'Contrato e acompanhamento', p: 'Com o contrato assinado, a equipe acompanha o jovem e a empresa ao longo da aprendizagem.' },
        ]}
      />

      <FotoBanda
        img="/assets/contratar.jpg"
        alt="Jovens aprendizes do CAMP Goiânia"
        eyebrow="Responsabilidade social"
        title="Jovens preparados para a rotina da sua empresa"
        text="Há mais de cinco décadas o CAMP Goiânia aproxima empresas e jovens, com formação e acolhimento em cada etapa."
        href="#contato-empresa"
        cta="Quero contratar"
        flip
      />

      <Section id="contato-empresa">
        <Head eyebrow="Fale com o CAMP" title="Quero contratar jovem aprendiz" lead="Deixe seus dados e a equipe retorna. Se preferir, chame direto no WhatsApp." />
        <CompanyForm whatsapp={wa} />
        <p className="note tc">Calcule também a <Link href="/cota-jovem-aprendiz"><b>cota de aprendizes</b></Link> da sua empresa.</p>
      </Section>

      <Section className="bg-soft">
        <Head eyebrow="Dúvidas frequentes" title="Perguntas sobre contratar jovem aprendiz" />
        <Faq items={FAQ_HIRE} />
      </Section>

      <CtaBand title="Vamos conversar sobre a sua vaga de jovem aprendiz?" text="Fale com o time do CAMP pelo WhatsApp e descubra como contratar jovens aprendizes para a sua empresa.">
        <a className="btn" href={wa} target="_blank" rel="noopener noreferrer"><IconWhatsapp width={20} height={20} /> Falar no WhatsApp</a>
      </CtaBand>
    </>
  )
}
