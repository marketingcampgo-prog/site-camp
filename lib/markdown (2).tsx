import Link from 'next/link'
import type { ReactNode } from 'react'

/**
 * Markdown simples e SEGURO para os posts do blog. Gera elementos React (nunca HTML cru),
 * então nenhum <script> ou atributo perigoso passa. Links e imagens só aceitam endereços seguros.
 *
 * Suporta: # ## ### títulos · **negrito** · *itálico* · [texto](link) · ![descrição](imagem)
 *          - lista · 1. lista numerada · > citação · --- linha · `código`
 */

const safeHref = (u: string) => (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(u) ? u : '')
const safeSrc = (u: string) => (/^https?:\/\/\S+$/i.test(u) || /^\/assets\/\S+$/.test(u) ? u : '')

const INLINE = /\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`/

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = []
  let rest = text
  let n = 0
  while (rest) {
    const m = INLINE.exec(rest)
    if (!m) {
      out.push(rest)
      break
    }
    if (m.index > 0) out.push(rest.slice(0, m.index))
    const key = `${keyBase}-${n++}`
    if (m[1] !== undefined) out.push(<strong key={key}>{inline(m[1], key)}</strong>)
    else if (m[2] !== undefined) out.push(<em key={key}>{inline(m[2], key)}</em>)
    else if (m[5] !== undefined) out.push(<code key={key}>{m[5]}</code>)
    else {
      const href = safeHref(m[4])
      if (!href) out.push(m[3])
      else if (/^https?:\/\//i.test(href) || href.startsWith('mailto:') || href.startsWith('tel:'))
        out.push(
          <a key={key} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
            {inline(m[3], key)}
          </a>,
        )
      else
        out.push(
          <Link key={key} href={href}>
            {inline(m[3], key)}
          </Link>,
        )
    }
    rest = rest.slice(m.index + m[0].length)
  }
  return out
}

const withBreaks = (lines: string[], key: string): ReactNode[] =>
  lines.flatMap((l, i) => (i ? [<br key={`${key}-br${i}`} />, ...inline(l, `${key}-${i}`)] : inline(l, `${key}-${i}`)))

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n?/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let i = 0
  let k = 0

  while (i < lines.length) {
    const line = lines[i]
    const key = `b${k++}`
    if (!line.trim()) {
      i++
      continue
    }

    const h = /^(#{1,4})\s+(.+?)\s*#*$/.exec(line)
    if (h) {
      // O título do post já é o <h1>, então "#" vira h2.
      const level = Math.max(2, h[1].length)
      const Tag = (`h${level}`) as 'h2' | 'h3' | 'h4'
      blocks.push(<Tag key={key}>{inline(h[2], key)}</Tag>)
      i++
      continue
    }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      blocks.push(<hr key={key} />)
      i++
      continue
    }
    const img = /^!\[([^\]]*)\]\((\S+?)\)\s*$/.exec(line)
    if (img) {
      const src = safeSrc(img[2])
      if (src)
        blocks.push(
          <figure key={key}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={img[1]} loading="lazy" decoding="async" />
            {img[1] && <figcaption>{img[1]}</figcaption>}
          </figure>,
        )
      i++
      continue
    }
    if (/^>\s?/.test(line)) {
      const q: string[] = []
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''))
      blocks.push(<blockquote key={key}>{withBreaks(q, key)}</blockquote>)
      continue
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*]\s+/, ''))
      blocks.push(<ul key={key}>{items.map((t, j) => <li key={j}>{inline(t, `${key}-${j}`)}</li>)}</ul>)
      continue
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''))
      blocks.push(<ol key={key}>{items.map((t, j) => <li key={j}>{inline(t, `${key}-${j}`)}</li>)}</ol>)
      continue
    }
    const para: string[] = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,4}\s|>\s?|\s*[-*]\s+|\s*\d+[.)]\s+|!\[[^\]]*\]\(\S+?\)\s*$|\s*(-{3,}|\*{3,})\s*$)/.test(lines[i])
    )
      para.push(lines[i++])
    blocks.push(<p key={key}>{withBreaks(para, key)}</p>)
  }

  return <>{blocks}</>
}

/** Texto puro (sem marcação) para descrições e SEO. */
export function plainText(source: string, max = 160): string {
  const t = source
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
}
