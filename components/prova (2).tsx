import type { Depoimento, FotoGaleria, Numero, Parceiro } from '@/lib/site'
import { Head, Section } from './ui'

/** Blocos de credibilidade. Só aparecem quando há conteúdo cadastrado no painel (nada inventado). */

/** Anima o número quando o valor tem a forma "+10 mil" ou "53 anos"; senão mostra como está. */
function Count({ valor }: { valor: string }) {
  const m = /^(\D*?)(\d+)(\D*)$/.exec(valor.trim())
  if (!m) return <b>{valor}</b>
  return <b className="rv" data-to={m[2]} data-p={m[1]} data-s={m[3]}>{valor}</b>
}

export function Numeros({ items }: { items: Numero[] }) {
  if (!items.length) return null
  return (
    <section className="nums" aria-label="O CAMP em números">
      <div className="w">
        <ul>
          {items.map((n) => (
            <li key={n.id} className="rv"><Count valor={n.valor} /><span>{n.rotulo}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Depoimentos({ items }: { items: Depoimento[] }) {
  if (!items.length) return null
  return (
    <Section>
      <Head eyebrow="Depoimentos" title="Quem já passou pelo CAMP" />
      <div className="dgrid">
        {items.map((d) => (
          <figure className="dep rv" key={d.id}>
            <blockquote>“{d.texto}”</blockquote>
            <figcaption>
              {d.foto && /* eslint-disable-next-line @next/next/no-img-element */ <img src={d.foto} alt="" width={48} height={48} loading="lazy" />}
              <span><b>{d.nome}</b>{d.papel && <small>{d.papel}</small>}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Section>
  )
}

export function Parceiros({ items }: { items: Parceiro[] }) {
  const list = items.filter((p) => p.logo)
  if (!list.length) return null
  return (
    <Section className="bg-soft">
      <Head eyebrow="Parceiros" title="Empresas que contratam com o CAMP" />
      <ul className="logos">
        {list.map((p) => (
          <li key={p.id} className="rv">
            {p.link ? (
              <a href={p.link} target="_blank" rel="noopener noreferrer" aria-label={p.nome}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.logo} alt={p.nome} loading="lazy" />
              </a>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.logo} alt={p.nome} loading="lazy" />
            )}
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Galeria({ items }: { items: FotoGaleria[] }) {
  if (!items.length) return null
  return (
    <Section>
      <Head eyebrow="Galeria" title="Momentos do CAMP" />
      <div className="galeria">
        {items.map((g) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={g.id} className="rv" src={g.img} alt={g.alt || 'Foto de atividade do CAMP Goiânia'} loading="lazy" decoding="async" />
        ))}
      </div>
    </Section>
  )
}
