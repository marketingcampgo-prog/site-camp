import Image from 'next/image'
import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import CopyButton from '@/components/CopyButton'
import { CtaBand, FotoBanda } from '@/components/blocks'
import { Card, Head, PageHero, Section } from '@/components/ui'
import { IconPeople, IconShield, IconStar } from '@/components/icons'
import { getPublicSite } from '@/lib/db'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { ADDRESS, CNPJ, whatsappLink } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Doe para o CAMP Goiânia: Ajude Jovens Aprendizes | Pix',
  description: 'Faça uma doação via Pix para o CAMP Goiânia e apoie programas de aprendizagem profissional, convivência e oficinas para jovens de Goiânia.',
  path: '/doe',
})

export default async function Doe() {
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['Doe', '/doe']])} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Doe', '/doe']]}
        title="Doe para o CAMP Goiânia"
        text="Sua contribuição ajuda a manter programas de aprendizagem, convivência e oficinas que abrem portas para jovens de Goiânia."
      />

      <Section>
        <div className="pix">
          <div className="rv">
            <p className="eb">Doação via Pix</p>
            <h2 className="t">Nos ajude a crescer!</h2>
            <p className="lead">Aponte a câmera para o QR Code ou copie a chave Pix (CNPJ). Qualquer valor faz diferença.</p>
            <p style={{ marginTop: 12, fontSize: 14 }}>Instituição: CAMP Goiânia · CNPJ {CNPJ}<br />{ADDRESS.street}, {ADDRESS.neighborhood}, {ADDRESS.city}/{ADDRESS.state}</p>
          </div>
          <div className="pixcard rv">
            <Image src="/assets/pix-qr.svg" alt="QR Code Pix do CAMP Goiânia" width={220} height={220} unoptimized />
            <div className="lab">Chave Pix (CNPJ)</div>
            <div className="key">{CNPJ}</div>
            <p style={{ fontSize: 13 }}>CAMP Goiânia</p>
            <CopyButton text={CNPJ} />
          </div>
        </div>
      </Section>

      <FotoBanda
        img="/assets/p4.jpg"
        alt="Jovens atendidos pelo CAMP Goiânia"
        eyebrow="Faça parte"
        title="Sua doação ajuda a abrir portas para o primeiro emprego"
        text="O CAMP Goiânia sustenta programas de aprendizagem, convivência e oficinas com a ajuda da comunidade."
        href="#pix"
        cta="Ver chave Pix"
      />
      <Section className="bg-soft">
        <Head eyebrow="Outras formas de ajudar" title="Você também pode contribuir de outras maneiras" />
        <div className="g3">
          <Card icon={<IconPeople />} color="c1" title="Contrate um aprendiz">Abrir uma vaga de <Link href="/contratar-jovem-aprendiz"><b>jovem aprendiz</b></Link> muda a vida de um jovem e de sua família.</Card>
          <Card icon={<IconStar />} color="c2" title="Divulgue as vagas">Compartilhe as <Link href="/vagas-jovem-aprendiz"><b>vagas de jovem aprendiz</b></Link> com quem está procurando o primeiro emprego.</Card>
          <Card icon={<IconShield />} color="c4" title="Seja parceiro ou voluntário">Fale com a equipe e descubra como apoiar projetos e oficinas do CAMP.</Card>
        </div>
        <p className="note tc">A destinação das doações segue as finalidades institucionais do CAMP. Veja a página de <Link href="/transparencia"><b>transparência</b></Link>.</p>
      </Section>

      <CtaBand title="Quer apoiar de outro jeito?" text="Converse com a equipe do CAMP Goiânia sobre parcerias e voluntariado.">
        <a className="btn" href={whatsappLink(config.whatsappGeral, 'Olá! Quero apoiar o CAMP Goiânia.')} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>
      </CtaBand>
    </>
  )
}
