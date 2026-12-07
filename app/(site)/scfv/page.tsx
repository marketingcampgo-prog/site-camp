import Image from 'next/image'
import Link from 'next/link'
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
      <section className="sec bg-acc" id="inscricao">
        <div className="w">
          <div className="scfv-card rv">
            <div>
              <p className="eb">Inscrições Abertas!</p>
              <h2>Inscrições para o Curso Gratuito de Inserção ao Mundo do Trabalho do SCFV</h2>
              <p>
                Nossas Inscrições para o SCFV - Serviço de Convivência e Fortalecimento de Vínculos - Paulo Henrique de Andrade
                estão abertas até o dia <span>{config.prazoInscricao}</span> com Inscrições Online para o período Matutino e
                Vespertino. Os requisitos mínimos são ter entre 15 a 17 anos de idade e estar matriculado no ensino público.
              </p>
              <div className="acts">
                <a className="btn" href={inscricao} target="_blank" rel="noopener noreferrer">Inscreva-se agora →</a>
              </div>
            </div>
            <div className="facts">
              <div><b>Prazo</b><span>{config.prazoInscricao}</span></div>
              <div><b>Períodos</b><span>Matutino e Vespertino</span></div>
              <div><b>Requisitos</b><span>15 a 17 anos · ensino público</span></div>
            </div>
          </div>
        </div>
      </section>

      <Section>
        <div className="split">
          <div className="rv hist-txt">
            <p className="eb">Concurso cultural</p>
            <h2 className="t">Desenho e Pintura “Cerrado, Trabalho e Juventude”</h2>
            <p>
              O CAMP Goiânia promove o concurso de desenho e pintura “Cerrado, Trabalho e Juventude”, que valoriza o
              talento dos jovens e premia os três primeiros colocados.
            </p>
            <ul className="list">
              <li>1º lugar: R$ 500</li>
              <li>2º lugar: R$ 250</li>
              <li>3º lugar: R$ 150</li>
            </ul>
            <p>Regulamento, prazos e inscrição: fale com a equipe do CAMP.</p>
            <a className="btn" href={whatsappLink(config.whatsappGeral, 'Olá! Gostaria de saber mais sobre o concurso Cerrado, Trabalho e Juventude.')} target="_blank" rel="noopener noreferrer">Saber mais pelo WhatsApp</a>
          </div>
          <Image src="/assets/p2.jpg" alt="Jovens participando de atividade do CAMP Goiânia" width={752} height={519} sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </Section>
    </>
  )
}
