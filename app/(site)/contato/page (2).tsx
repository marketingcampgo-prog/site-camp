import JsonLd from '@/components/JsonLd'
import { Card, PageHero, Section } from '@/components/ui'
import { IconPhone, IconPin, IconWhatsapp } from '@/components/icons'
import { getPublicSite } from '@/lib/db'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { ADDRESS, CNPJ, MAPS_URL, telLink, whatsappLink } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Contato CAMP Goiânia: Telefone, WhatsApp e Endereço',
  description: 'Fale com o CAMP Goiânia sobre jovem aprendiz, vagas, cursos gratuitos e parcerias. Telefone, WhatsApp e endereço no Setor Central, Goiânia.',
  path: '/contato',
})

const formatWhats = (n: string) => {
  const d = n.replace(/\D/g, '').replace(/^55/, '')
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d[2]} ${d.slice(3, 7)}-${d.slice(7)}` : n
}

export default async function Contato() {
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['Contato', '/contato']])} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Contato', '/contato']]}
        title="Fale com o CAMP Goiânia"
        text="Jovem aprendiz, empresas, famílias e parceiros: estamos prontos para atender você em Goiânia."
      />
      <Section>
        <h2 className="sr-only">Canais de atendimento</h2>
        <div className="g3">
          <div className="card rv">
            <div className="ic c3"><IconPhone /></div>
            <h3>Telefone</h3>
            <p style={{ marginBottom: 16 }}>{config.telefone}</p>
            <a className="btn outline" href={telLink(config.telefone)}>Ligar agora</a>
          </div>
          <div className="card rv">
            <div className="ic c5"><IconWhatsapp /></div>
            <h3>WhatsApp</h3>
            <p style={{ marginBottom: 16 }}>{formatWhats(config.whatsappGeral)}</p>
            <a className="btn outline" href={whatsappLink(config.whatsappGeral, 'Olá! Gostaria de falar com o CAMP Goiânia.')} target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</a>
          </div>
          <div className="card rv">
            <div className="ic c1"><IconPin /></div>
            <h3>Endereço</h3>
            <p style={{ marginBottom: 16 }}>{ADDRESS.street}<br />{ADDRESS.neighborhood}, {ADDRESS.city}, {ADDRESS.state}, {ADDRESS.zip}</p>
            <a className="btn outline" href={MAPS_URL} target="_blank" rel="noopener noreferrer">Abrir no Maps</a>
          </div>
        </div>
        <div className="card rv partner" id="parceria">
          <div>
            <h3>Quer ser parceiro do CAMP?</h3>
            <p>Empresas e instituições comprometidas com a formação profissional e o protagonismo juvenil.</p>
          </div>
          <a className="btn" href={whatsappLink(config.whatsappVendas, 'Olá! Gostaria de ser parceiro do CAMP Goiânia.')} target="_blank" rel="noopener noreferrer">Seja também um parceiro</a>
        </div>
        {config.googlePerfil && (
          <p className="note tc">Já conhece o CAMP? <a href={config.googlePerfil} target="_blank" rel="noopener noreferrer"><b>Avalie a gente no Google</b></a>.</p>
        )}
        <p className="note">CNPJ {CNPJ}</p>
      </Section>
    </>
  )
}
