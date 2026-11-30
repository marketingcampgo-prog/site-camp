import Image from 'next/image'
import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import { Pilares } from '@/components/blocks'
import { PageHero, Section, Card } from '@/components/ui'
import { IconNet, IconShield, IconStar } from '@/components/icons'
import { Galeria } from '@/components/prova'
import { getPublicSite } from '@/lib/db'
import { HISTORY_FACTS } from '@/lib/content'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import { yearsOfHistory } from '@/lib/site'

export const metadata = pageMetadata({
  title: `História do CAMP Goiânia: ${yearsOfHistory()} anos de Jovem Aprendiz`,
  description: 'Conheça a história, a missão, a visão e os valores do CAMP Goiânia, pioneiro em Goiânia no primeiro emprego e na aprendizagem profissional.',
  path: '/historia',
})

const TIMELINE = [
  { ano: '1960', texto: 'Toma posse como Juiz de Direito da Comarca de São Carlos, Estado de São Paulo, o Dr. Marino da Costa Terra, a quem foi atribuída a vara privativa de menores. Diante dos problemas levantados naquela Comarca em seu discurso de posse, formulou o compromisso de trabalhar em favor da promoção do jovem desassistido.' },
  { ano: '1961', texto: 'Dá-se início a um trabalho de associativismo infanto-juvenil, sem esboçar, contudo, as linhas definidas do patrulherismo.' },
  { ano: '1962', texto: 'Como fruto do trabalho, surge em 2 de abril, em São Carlos, o primeiro C.A.M.P. – Círculo de Amigos do Menor Patrulheiro.' },
  {
    ano: '1963',
    texto: 'Ocorre a reformulação do estatuto do CAMP São Carlos, denominado CAMP – Dr. Marino da Costa Terra, que chegou a atender 1.100 meninos e 200 meninas.',
    extra: 'Dr. Marino da Costa Terra procurou enfrentar o problema do jovem desassistido, combatendo-o em suas fontes, avaliando ser mais importante fazer o trabalho preventivo para evitar que o adolescente chegasse à condição de ato infracional, em um processo que o marcaria por toda a sua vida. Entendeu, como solução, dar ao adolescente uma orientação educativa, por sua ação voluntária, contando também com o apoio da comunidade e dos familiares dos adolescentes.',
  },
]

export default async function Historia() {
  const years = yearsOfHistory()
  const { config } = await getPublicSite()
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['História', '/historia']])} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['História', '/historia']]}
        title={`${years} anos trabalhando pela juventude`}
        text="Círculo de Apoio à Aprendizagem Profissional de Goiânia: pioneiros no primeiro emprego com dignidade em Goiânia."
      />
      <Section>
        <div className="split">
          <div className="rv hist-txt">
            <p className="eb">Nossa história</p>
            <h2 className="t">{years} anos de História</h2>
            <p>
              Embasados na filosofia criada por Marino Terra, a solução para a questão do atendimento social e educacional
              ao jovem nos bairros da grande Goiânia realizaram uma aliança em prol desta obra. Hoje, a entidade ministra
              curso de Qualificação Profissional, tendo em seu currículo “Informática Básica e Avançada”, Desenvolvimento
              Pessoal e Profissional, Relação Interpessoal e Ética, Marketing, Cooperativismo, entre outras disciplinas, e
              desenvolve programa de orientação e assistência social respeitado e reconhecido nesta comunidade. A ação
              socioeducativa se completa com o programa de aprendizagem profissional implantado desde 2001.
            </p>
            <p>
              Nestes mais de quarenta anos de funcionamento, o CAMP Goiânia já atendeu mais de cinco mil adolescentes, os
              quais são acompanhados e avaliados continuadamente.
            </p>
            <Link className="btn" href="/jovem-aprendiz">Conheça o programa Jovem Aprendiz</Link>
          </div>
          <Image src="/assets/p4.jpg" alt="Jovens aprendizes do CAMP Goiânia" width={726} height={371} sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </Section>

      <Section className="bg-lav">
        <div className="g3 mvv">
          <Card icon={<IconStar />} color="c4" title="Missão">
            Nossa missão é oferecer cursos de capacitação profissional de qualidade, promovendo a formação integral de
            jovens em situação de vulnerabilidade social. Dessa forma, contribuímos com a inserção desses jovens no mercado
            de trabalho, para que possam alcançar sua independência financeira e realizar seus sonhos.
          </Card>
          <Card icon={<IconNet />} color="c3" title="Visão">
            Ser referência nacional na formação de jovens profissionais capacitados e comprometidos com o desenvolvimento
            sustentável, expandindo o impacto social em outras regiões do país. Nosso trabalho no CAMP é muito mais do que
            oferecer cursos profissionalizantes.
          </Card>
          <Card icon={<IconShield />} color="c1" title="Valores">
            Estamos comprometidos em proporcionar a transformação social e a mudança de vida de nossos jovens. Para isso,
            nossas ações são fundamentadas em valores sólidos e práticas éticas, além de buscarmos constantemente
            aprimoramento e parcerias estratégicas. Juntos, podemos mudar o futuro de muitos jovens e contribuir para um
            mundo melhor.
          </Card>
        </div>
      </Section>

      <Section>
        <div className="head">
          <p className="eb">Linha do tempo</p>
          <h2 className="t">Pioneiros em acreditar na Aprendizagem Profissional</h2>
          <p className="lead">Ordem cronológica da história do CAMP Goiânia.</p>
        </div>
        <ol className="tl">
          {TIMELINE.map((t) => (
            <li className="rv" key={t.ano}>
              <span className="yr">{t.ano}</span>
              <div>
                <p>{t.texto}</p>
                {t.extra && <p>{t.extra}</p>}
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <section className="stats">
        <div className="w g4">
          {HISTORY_FACTS.map((f) => (
            <div key={f.l}>
              <b className="rv" data-to={f.n} data-p={f.p} data-s={f.s}>{f.p}{f.n}{f.s}</b>
              <span>{f.l}</span>
            </div>
          ))}
          <div>
            <b className="rv" data-to={years}>{years}</b>
            <span>Anos de história</span>
          </div>
        </div>
      </section>

      <Pilares />
      <Galeria items={config.galeria} />
    </>
  )
}
