/**
 * Revisão de texto em português para o editor do blog.
 * `revisarLocal` roda no navegador (instantâneo, sem enviar nada). O servidor soma o LanguageTool.
 */

export interface Achado {
  trecho: string
  sugestoes: string[]
  mensagem: string
  tipo: 'ortografia' | 'gramática' | 'pontuação' | 'estilo'
  /** Pedaço do texto ao redor, para localizar o trecho certo ao aplicar. */
  contexto: string
  origem: 'local' | 'languagetool'
}

/** Remove a marcação (títulos, negrito, links, imagens, listas) e devolve só o texto corrido. */
export function textoLimpo(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,4}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*(?:[-*]|\d+[.)])\s+/gm, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1$2')
}

/** Erros comuns de escrita que quase nunca são intencionais. */
const TROCAS: [RegExp, string, string][] = [
  [/\bporisso\b/gi, 'por isso', 'Escreve-se separado: “por isso”.'],
  [/\bderrepente\b/gi, 'de repente', 'Escreve-se separado: “de repente”.'],
  [/\bafim de\b/gi, 'a fim de', 'A locução é “a fim de” (separado).'],
  [/\bexcessão\b/gi, 'exceção', 'Grafia correta: “exceção”.'],
  [/\bintersessão\b/gi, 'interseção', 'Grafia correta: “interseção”.'],
  [/\bimpecilho\b/gi, 'empecilho', 'Grafia correta: “empecilho”.'],
  [/\bmenas\b/gi, 'menos', '“Menos” não varia: não existe “menas”.'],
  [/\bhaviam\b(?= (?:muitos|vários|poucos|jovens|vagas|pessoas))/gi, 'havia', 'O verbo “haver” (existir) fica no singular: “havia”.'],
  [/\bfazem (\d+|dois|três|quatro|cinco|vários|muitos) anos\b/gi, 'faz $1 anos', 'O verbo “fazer” indicando tempo fica no singular: “faz”.'],
  [/\bhá (\d+|dois|três|quatro|cinco|muitos|vários) anos atrás\b/gi, 'há $1 anos', '“Há … atrás” é redundante: use só “há”.'],
  [/\bcomprimentar\b/gi, 'cumprimentar', 'Para saudar alguém, o verbo é “cumprimentar”.'],
  [/\bpra mim (fazer|ir|ver|estudar|trabalhar)\b/gi, 'para eu $1', '“Mim” não conjuga verbo: use “para eu”.'],
  [/\bjovens? aprendis\b/gi, 'jovem aprendiz', 'O plural de “aprendiz” é “aprendizes”; no singular, “aprendiz”.'],
  [/\baprendizs\b/gi, 'aprendizes', 'O plural é “aprendizes”.'],
]

const ctx = (t: string, i: number, len: number) => t.slice(Math.max(0, i - 30), Math.min(t.length, i + len + 30))

export function revisarLocal(markdown: string): Achado[] {
  const t = textoLimpo(markdown)
  const out: Achado[] = []
  const push = (trecho: string, i: number, sugestao: string, mensagem: string, tipo: Achado['tipo']) =>
    out.push({ trecho, sugestoes: sugestao === trecho ? [] : [sugestao], mensagem, tipo, contexto: ctx(t, i, trecho.length), origem: 'local' })

  for (const [re, certo, msg] of TROCAS) {
    if (!msg) continue
    for (const m of t.matchAll(re)) push(m[0], m.index ?? 0, m[0].replace(re, certo), msg, 'ortografia')
  }
  for (const m of t.matchAll(/(?<![\p{L}\d])(\p{L}{2,})\s+\1(?![\p{L}\d])/giu)) {
    // "que que" e "de de" podem ser corretos em casos raros; os demais são quase sempre erro de digitação
    push(m[0], m.index ?? 0, m[1], `Palavra repetida: “${m[1]}”.`, 'estilo')
  }
  for (const m of t.matchAll(/[^\S\n]{2,}(?=\S)/g)) push(m[0], m.index ?? 0, ' ', 'Espaço duplo.', 'pontuação')
  for (const m of t.matchAll(/(\S)[ \t]+([,.;:!?])(?=\s|$)/g)) push(m[0], m.index ?? 0, `${m[1]}${m[2]}`, 'Não há espaço antes da pontuação.', 'pontuação')
  for (const m of t.matchAll(/([\p{L}])([,;:])(?=\p{L})/gu)) push(m[0], m.index ?? 0, `${m[1]}${m[2]} `, 'Falta espaço depois da pontuação.', 'pontuação')
  for (const m of t.matchAll(/(?<!\.)\.\.(?!\.)/g)) push(m[0], m.index ?? 0, '.', 'Dois pontos seguidos: use um ponto (ou reticências com três).', 'pontuação')
  for (const m of t.matchAll(/(?<=[.!?]\s+)\p{Ll}\p{L}*/gu)) {
    const i = m.index ?? 0
    const antes = t.slice(Math.max(0, i - 6), i).trim()
    if (/\b(?:etc|sr|sra|dr|dra|prof|ex)\.$/i.test(antes)) continue
    push(m[0], i, m[0][0].toUpperCase() + m[0].slice(1), 'Frase começando com letra minúscula.', 'gramática')
  }
  // sem repetição do mesmo achado
  const seen = new Set<string>()
  return out.filter((a) => (seen.has(a.contexto + a.trecho) ? false : (seen.add(a.contexto + a.trecho), true)))
}

/** Aplica uma sugestão no markdown original: troca o trecho perto do contexto dado. */
export function aplicarAchado(md: string, a: Achado, sugestao: string): string | null {
  const alvo = a.trecho
  const posCtx = md.indexOf(a.contexto)
  let i = -1
  if (posCtx >= 0) {
    const dentro = a.contexto.indexOf(alvo)
    if (dentro >= 0) i = posCtx + dentro
  }
  if (i < 0) i = md.indexOf(alvo)
  if (i < 0) return null
  return md.slice(0, i) + sugestao + md.slice(i + alvo.length)
}

/** Métricas rápidas do texto. */
export function metricas(md: string) {
  const t = textoLimpo(md)
  const palavras = (t.match(/[\p{L}\d]+(?:[-'][\p{L}\d]+)*/gu) || []).length
  const frases = (t.match(/[^.!?\n]+[.!?]+/g) || []).length || (palavras ? 1 : 0)
  const h2 = (md.match(/^##\s+\S/gm) || []).length
  const linksInternos = (md.match(/\]\(\/[^)]*\)/g) || []).length
  return {
    palavras,
    leitura: Math.max(1, Math.round(palavras / 180)),
    mediaPalavrasPorFrase: frases ? Math.round(palavras / frases) : 0,
    h2,
    linksInternos,
    imagens: (md.match(/!\[[^\]]*\]\(/g) || []).length,
  }
}
