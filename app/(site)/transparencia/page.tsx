import JsonLd from '@/components/JsonLd'
import { PageHero, Section } from '@/components/ui'
import { getPublicSite } from '@/lib/db'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { ADDRESS, CNPJ, FOUNDED, safeUrl } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Transparência | CAMP Goiânia',
  description: 'Documentos, relatórios e informações institucionais do CAMP Goiânia: CNPJ, endereço e prestação de contas.',
  path: '/transparencia',
})

export default async function Transparencia() {
  const { config } = await getPublicSite()
  const docs = [...config.documentos].sort((a, b) => String(b.ano).localeCompare(String(a.ano)))
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['Transparência', '/transparencia']])} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Transparência', '/transparencia']]}
        title="Transparência"
        text="Informações institucionais e documentos do CAMP Goiânia, para quem apoia e confia no nosso trabalho."
      />
      <Section>
        <div className="prose">
          <h2 className="t rv">Dados da instituição</h2>
          <ul className="rv">
            <li><b>Nome:</b> CAMP Goiânia, Círculo de Apoio à Aprendizagem Profissional</li>
            <li><b>CNPJ:</b> {CNPJ}</li>
            <li><b>Endereço:</b> {ADDRESS.street}, {ADDRESS.neighborhood}, {ADDRESS.city}/{ADDRESS.state}, CEP {ADDRESS.zip}</li>
            <li><b>Atuação desde:</b> {FOUNDED.year}</li>
          </ul>
          <h2 className="t rv" style={{ marginTop: 36 }}>Documentos</h2>
          {docs.length === 0 && <p>Em breve, publicaremos aqui relatórios de atividades, estatuto e prestação de contas.</p>}
          {docs.map((d) => (
            <div className="doc rv" key={d.id}>
              <span><b>{d.titulo}</b>{d.ano && <> <small>({d.ano})</small></>}</span>
              <a className="btn outline" href={safeUrl(d.link)} target="_blank" rel="noopener noreferrer">Abrir</a>
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}
