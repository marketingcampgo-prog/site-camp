import Image from 'next/image'
import Link from 'next/link'
import { getPublicSite } from '@/lib/db'
import { getPosts } from '@/lib/posts'
import PostCard from '@/components/PostCard'
import { Depoimentos, Numeros, Parceiros } from '@/components/prova'
import { pageMetadata } from '@/lib/seo'
import { yearsOfHistory } from '@/lib/site'
import BannerCarousel from '@/components/BannerCarousel'
import CopyButton from '@/components/CopyButton'
import { Programas, Pilares, HistoriaCards, historyTitle, ComoFunciona } from '@/components/blocks'
import { Head, Section, VagasGrid } from '@/components/ui'
import { IconBars, IconCase, IconPin, IconUser } from '@/components/icons'
import { CNPJ } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Jovem Aprendiz em Goiânia: Seja Aprendiz ou Contrate | CAMP',
  description: `Quer ser jovem aprendiz ou contratar jovem aprendiz em Goiânia? O CAMP oferece formação, vagas, currículo grátis e apoio às empresas há ${yearsOfHistory()} anos.`,
  path: '/inicio',
})

export default async function Inicio() {
  const [{ config, banners, vagas }, posts] = await Promise.all([getPublicSite(), getPosts(3)])
  const years = yearsOfHistory()

  return (
    <>
      <BannerCarousel banners={banners} />

      <section className="quick">
        <div className="w g4">
          <Link className="qt rv" href="/jovem-aprendiz">
            <div className="ic c1"><IconUser /></div>
            <div><h3>Adolescente</h3><p>Deseja ser um Jovem Aprendiz?</p></div>
          </Link>
          <Link className="qt rv" href="/contratar-jovem-aprendiz">
            <div className="ic c2"><IconCase /></div>
            <div><h3>Empresário</h3><p>Precisa de Jovem Aprendiz?</p></div>
          </Link>
          <Link className="qt rv" href="/scfv#inscricao">
            <div className="ic c3"><IconBars /></div>
            <div><h3>Inscrições SCFV</h3><p>Curso gratuito, 15 a 17 anos</p></div>
          </Link>
          <Link className="qt rv" href="/vagas-jovem-aprendiz">
            <div className="ic c4"><IconPin /></div>
            <div><h3>Vagas abertas</h3><p>Oportunidades de aprendizagem</p></div>
          </Link>
        </div>
      </section>

      <section className="sec intro">
        <div className="w">
          <div className="ihead tc">
            <p className="eb rv"><span className="edot" /> CAMP Goiânia · há {years} anos</p>
            <h1 className="t big rv">
              <span className="gt">Jovem Aprendiz em Goiânia</span>
              <span className="sub">seja aprendiz ou contrate</span>
            </h1>
          </div>
          <div className="iduo">
            <article className="icard rv">
              <h2>Quer se tornar jovem aprendiz?</h2>
              <p>
                Crie seu currículo, acompanhe as vagas e comece sua carreira com formação e acolhimento, com carteira
                assinada e o apoio do CAMP Goiânia em cada etapa.
              </p>
              <Link className="btn" href="/jovem-aprendiz">Quero ser jovem aprendiz →</Link>
            </article>
            <article className="icard alt rv">
              <h2>Quer contratar jovem aprendiz?</h2>
              <p>
                Conheça os benefícios da Lei da Aprendizagem e conte com o CAMP Goiânia para selecionar, formar e
                acompanhar os jovens da sua empresa, sem burocracia.
              </p>
              <Link className="btn outline" href="/contratar-jovem-aprendiz">Quero contratar jovem aprendiz →</Link>
            </article>
          </div>
        </div>
      </section>

      <ComoFunciona
        className="bg-soft"
        eyebrow="Como funciona"
        title="Do currículo ao [[primeiro emprego]] em 3 passos"
        steps={[
          { t: 'Crie seu currículo', p: <>Use a ferramenta gratuita do CAMP para montar seu currículo de jovem aprendiz em poucos minutos. <Link href="/criar-curriculo"><b>Criar currículo →</b></Link></> },
          { t: 'Escolha uma vaga', p: <>Acompanhe as vagas anunciadas pelas empresas parceiras e candidate-se. <Link href="/vagas-jovem-aprendiz"><b>Ver vagas →</b></Link></> },
          { t: 'Comece com acolhimento', p: <>O CAMP Goiânia orienta você na entrevista e acompanha sua formação. <Link href="/jovem-aprendiz"><b>Como funciona →</b></Link></> },
        ]}
      />

      <Programas />

      <section className="sec bg-acc" id="scfv">
        <div className="w">
          <div className="scfv-card rv">
            <div>
              <p className="eb">Inscrições Abertas!</p>
              <h2>Inscrições para o Curso Gratuito de Inserção ao Mundo do Trabalho do SCFV</h2>
              <p>
                Nossas Inscrições para o SCFV - Serviço de Convivência e Fortalecimento de Vínculos - Paulo Henrique de
                Andrade estão abertas até o dia <span>{config.prazoInscricao}</span> com Inscrições Online para o período
                Matutino e Vespertino. Os requisitos mínimos são ter entre 15 a 17 anos de idade e estar matriculado no
                ensino público.
              </p>
              <div className="acts">
                <Link className="btn" href="/scfv#inscricao">Inscreva-se agora →</Link>
                <Link className="btn outline" href="/scfv">Saiba mais</Link>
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

      <Section className="bg-mint" id="vagas">
        <Head
          center={false}
          eyebrow="Oportunidades"
          title="Vagas de [[Jovem Aprendiz]] abertas"
          lead="Confira as vagas de jovem aprendiz anunciadas pelas empresas parceiras do CAMP Goiânia."
        />
        <VagasGrid vagas={vagas} limit={3} />
        <p style={{ marginTop: 32 }}><Link className="btn" href="/vagas-jovem-aprendiz">Ver todas as vagas →</Link></p>
      </Section>

      <Section>
        <Head eyebrow="Círculo de Apoio à Aprendizagem Profissional" title={historyTitle()} />
        <div className="g3"><HistoriaCards /></div>
        <p className="tc rv" style={{ marginTop: 36 }}><Link className="btn outline" href="/historia">Conheça mais sobre o CAMP →</Link></p>
      </Section>

      <Numeros items={config.numeros} />

      <Pilares />

      {posts.length > 0 && (
        <Section id="blog">
          <Head eyebrow="Blog" title="Últimas do [[blog]]" lead="Dicas e novidades sobre jovem aprendiz, primeiro emprego e aprendizagem profissional." />
          <div className="bgrid">{posts.map((p) => <PostCard key={p.id} post={p} />)}</div>
          <p className="tc" style={{ marginTop: 36 }}><Link className="btn outline" href="/blog">Ver todos os posts →</Link></p>
        </Section>
      )}

      <section className="sec bg-soft">
        <div className="w split">
          <div className="rv">
            <p className="eb">Alianças que Geram Oportunidades</p>
            <h2 className="t">Redes de Transformação</h2>
            <p className="lead">
              No CAMP Goiânia, impulsionamos o futuro por meio do trabalho conjunto. Unimos forças com organizações e
              empresas comprometidas com a formação profissional e o protagonismo juvenil, expandindo caminhos e
              transformando realidades no mercado e na sociedade.
            </p>
            <Link className="btn" href="/contato#parceria">Seja também um parceiro</Link>
          </div>
          <Image src="/assets/p2.jpg" alt="Jovens participando de atividade do CAMP Goiânia" width={752} height={519} sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
      </section>

      <section className="cvband" id="curriculo">
        <div className="w">
          <div className="in">
            <h2 className="rv">Com dificuldades de fazer seu currículo?</h2>
            <svg className="scr rv" viewBox="0 0 440 46" fill="none" aria-hidden="true">
              <path d="M6 30C90 20 250 14 432 10M30 40C150 32 290 28 420 31M300 38C340 34 372 33 405 36" stroke="#B4F5A6" strokeWidth="6" strokeLinecap="round" />
            </svg>
            <Link className="pill rv" href="/criar-curriculo">→ Criar Currículo</Link>
            <p className="rv">
              O CAMP Goiânia desenvolveu uma ferramenta para te ajudar na sua entrevista de emprego! Clique em &quot;criar
              currículo&quot; e preencha seus dados para gerar seu currículo de jovem aprendiz automaticamente.
            </p>
          </div>
        </div>
      </section>

      <Depoimentos items={config.depoimentos} />
      <Parceiros items={config.parceiros} />

      <section className="sec" id="doacao">
        <div className="w pix">
          <div className="rv">
            <p className="eb">Faça uma doação</p>
            <h2 className="t">Nos ajude a crescer!</h2>
            <p className="lead">Sua contribuição sustenta os programas de aprendizagem, convivência e oficinas do CAMP Goiânia.</p>
          </div>
          <div className="pixcard rv">
            <Image src="/assets/pix-qr.svg" alt="QR Code Pix do CAMP Goiânia" width={220} height={220} unoptimized />
            <div className="lab">Chave Pix (CNPJ)</div>
            <div className="key">{CNPJ}</div>
            <p style={{ fontSize: 13 }}>CAMP Goiânia</p>
            <CopyButton text={CNPJ} />
          </div>
        </div>
      </section>
    </>
  )
}
