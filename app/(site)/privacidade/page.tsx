import JsonLd from '@/components/JsonLd'
import { PageHero, Section } from '@/components/ui'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { CNPJ } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Política de Privacidade | CAMP Goiânia',
  description: 'Como o CAMP Goiânia trata dados pessoais no site: formulário de empresas, estatísticas anônimas e cookies.',
  path: '/privacidade',
})

export default function Privacidade() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['Privacidade', '/privacidade']])} />
      <PageHero crumbs={[['Início', '/inicio'], ['Privacidade', '/privacidade']]} title="Política de Privacidade" text="Transparência sobre os dados que tratamos neste site, em linha com a LGPD (Lei nº 13.709/2018)." />
      <Section>
        <div className="prose">
          <h2 className="t">Quem somos</h2>
          <p>Este site é do CAMP Goiânia (CNPJ {CNPJ}), controlador dos dados tratados aqui.</p>
          <h2 className="t">Dados que coletamos</h2>
          <ul>
            <li><b>Formulário de empresas:</b> nome da empresa, nome do contato, telefone, e-mail (opcional), número de funcionários e mensagem. Usamos apenas para responder ao seu pedido sobre contratação de jovens aprendizes, com base no seu consentimento.</li>
            <li><b>Estatísticas anônimas:</b> contamos visitas por página e cliques em botões, sem cookies, sem endereço IP e sem identificar você.</li>
            <li><b>Google Analytics (opcional):</b> só é carregado se você clicar em “Aceitar” no aviso de cookies. Você pode recusar sem prejuízo ao uso do site.</li>
            <li><b>Criador de currículo:</b> os dados digitados ficam no seu próprio navegador e não são enviados aos nossos servidores.</li>
          </ul>
          <h2 className="t">Por quanto tempo guardamos</h2>
          <p>Os contatos de empresas são mantidos pelo tempo necessário para o atendimento e excluídos quando não forem mais necessários.</p>
          <h2 className="t">Seus direitos</h2>
          <p>Você pode pedir acesso, correção ou exclusão dos seus dados e revogar o consentimento a qualquer momento, pelos canais da página de contato.</p>
          <p className="note">Este texto é um modelo informativo. Recomendamos a revisão por um profissional jurídico antes da divulgação final.</p>
        </div>
      </Section>
    </>
  )
}
