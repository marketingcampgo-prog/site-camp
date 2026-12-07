import Image from 'next/image'
import Link from 'next/link'
import { PROGRAMS } from '@/lib/content'
import { yearsOfHistory } from '@/lib/site'
import { Card, Head, Section } from './ui'
import type { ReactNode } from 'react'
import {
  IconDoc, IconFamily, IconNet, IconPeople, IconPlus, IconShield, IconStar, IconBars,
} from './icons'

export function Pilares() {
  return (
    <Section className="bg-soft">
      <Head eyebrow="Pilares" title="[[Fundamentais]]" />
      <div className="g3">
        <Card icon={<IconShield />} color="c1" title="Garantia e Defesa de Direitos">Atuação alinhada ao Sistema de Garantia de Direitos para assegurar proteção integral e cidadania plena aos nossos atendidos.</Card>
        <Card icon={<IconBars />} color="c3" title="Desenvolvimento Profissional e Pessoal">Estímulo contínuo ao aprendizado prático e teórico, valorizando o potencial, os talentos e os objetivos de cada jovem.</Card>
        <Card icon={<IconPlus />} color="c2" title="Parcerias e Sustentabilidade Social">Articulação constante com a comunidade e o setor privado para fortalecer ações comunitárias duradouras.</Card>
        <Card icon={<IconFamily />} color="c5" title="Acolhimento e Suporte Familiar">Valorização da estrutura familiar como pilar essencial no processo de crescimento e autonomia do aprendiz.</Card>
        <Card icon={<IconNet />} color="c1" title="Atuação Articulada e Comunitária">Conexão estratégica com órgãos públicos e entidades sociais para criar uma rede ampla de proteção.</Card>
        <Card icon={<IconStar />} color="c3" title="Equidade e Direitos Humanos">Compromisso inegociável com a igualdade de oportunidades, diversidade, respeito às gerações e justiça social.</Card>
      </div>
    </Section>
  )
}

export function HistoriaCards({ withHistory = true }: { withHistory?: boolean }) {
  return (
    <>
      {withHistory && (
        <Card icon={<IconDoc />} color="c4" title="Nossa história">
          Fundado em 1º de junho de 1973 como Círculo de Amigos do Menor Patrulheiro, fomos pioneiros na capital goiana ao abrir as portas do primeiro emprego com dignidade para centenas de jovens.
        </Card>
      )}
      <Card icon={<IconPeople />} color="c3" title="Público de Impacto">
        Direcionamos nossas ações ao acolhimento e desenvolvimento integral de adolescentes, jovens, núcleos familiares e pessoas idosas em situação de vulnerabilidade social.
      </Card>
      <Card icon={<IconShield />} color="c1" title="Compromisso Social">
        Garantimos formação cidadã e ética profissional pautadas na legislação vigente, capacitando novos aprendizes para construírem suas próprias trajetórias.
      </Card>
    </>
  )
}

export function Programas() {
  return (
    <section className="sec progs" id="programas">
      <div className="w">
        <Head
          eyebrow="Programas"
          title="O que oferecemos aos [[jovens]] e à [[comunidade]]"
          lead="Três frentes que se completam: trabalho, convivência e cuidado, com foco na aprendizagem profissional em Goiânia."
        />
        <div className="pgrid">
          {PROGRAMS.map((p, i) => (
            <article className="pcard rv" key={p.href}>
              <div className="im">
                <Image
                  src={`/assets/${p.img}.jpg`}
                  alt={p.title}
                  width={p.w}
                  height={p.h}
                  sizes="(max-width: 900px) 100vw, 33vw"
                  priority={false}
                />
                <span className="num" aria-hidden="true">0{i + 1}</span>
              </div>
              <div className="b">
                <span className="kk">{p.kicker}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <Link className="btn" href={p.href}>{p.cta}</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function CtaBand({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <section className="cta-band">
      <div className="w">
        <h2 className="rv">{title}</h2>
        <p className="rv">{text}</p>
        <div className="rv">{children}</div>
      </div>
    </section>
  )
}

export const historyTitle = () => `${yearsOfHistory()} anos trabalhando pela juventude`

/** Faixa com foto e texto sobre o azul do CAMP (sem inventar dados). */
export function FotoBanda({ img, alt, eyebrow, title, text, href, cta, flip = false }: { img: string; alt: string; eyebrow: string; title: string; text: string; href: string; cta: string; flip?: boolean }) {
  return (
    <section className="sec fbsec">
      <div className="w">
        <div className={`fband rv${flip ? ' flip' : ''}`}>
          <div className="fb-img"><Image src={img} alt={alt} fill sizes="(max-width: 900px) 100vw, 50vw" /></div>
          <div className="fb-txt">
            <p className="eb">{eyebrow}</p>
            <h2>{title}</h2>
            <p>{text}</p>
            <Link className="btn light" href={href}>{cta}</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/** Passo a passo em 3 etapas, com números grandes e linha de ligação. */
export function ComoFunciona({ eyebrow, title, steps, className = '' }: { eyebrow: string; title: string; steps: { t: string; p: ReactNode }[]; className?: string }) {
  return (
    <Section className={className}>
      <Head eyebrow={eyebrow} title={title} />
      <ol className="how">
        {steps.map((s, i) => (
          <li className="rv" key={s.t} style={{ ['--d' as string]: `${i * 0.12}s` }}>
            <span className="n">{i + 1}</span>
            <h3>{s.t}</h3>
            <p>{s.p}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
