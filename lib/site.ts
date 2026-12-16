/** Constantes do site: um só lugar para endereço, CNPJ, links e textos fixos. */
const DEFAULT_SITE_URL = 'https://www.campgo.org.br'
/** Usa NEXT_PUBLIC_SITE_URL só se for um endereço http(s) válido (ignora "#", vazio, texto solto). */
function siteUrl(): string {
  const v = (process.env.NEXT_PUBLIC_SITE_URL || '').trim()
  try {
    const u = new URL(v)
    if (u.protocol === 'http:' || u.protocol === 'https:') return u.origin
  } catch { /* usa o padrão */ }
  return DEFAULT_SITE_URL
}
export const SITE_URL = siteUrl()
export const SITE_NAME = 'CAMP Goiânia'
export const FOUNDED = { year: 1973, iso: '1973-06-01' }
export const CNPJ = '01.283.274/0001-06'
export const ADDRESS = {
  street: 'R. 57, Paulo Henrique de Andrade, 47',
  neighborhood: 'St. Central',
  city: 'Goiânia',
  state: 'GO',
  zip: '74045-060',
}
export const MAPS_URL =
  'https://www.google.com/maps/search/?api=1&query=R.+57+Paulo+Henrique+de+Andrade+47+Setor+Central+Goi%C3%A2nia'

/** Anos de história, calculado na hora (nunca fica desatualizado). */
export function yearsOfHistory(now = new Date()): number {
  const start = new Date(FOUNDED.iso)
  let years = now.getFullYear() - start.getFullYear()
  const beforeAnniversary =
    now.getMonth() < start.getMonth() || (now.getMonth() === start.getMonth() && now.getDate() < start.getDate())
  if (beforeAnniversary) years -= 1
  return years
}

export interface Depoimento { id: number; nome: string; papel: string; texto: string; foto: string }
export interface Parceiro { id: number; nome: string; logo: string; link: string }
export interface Numero { id: number; valor: string; rotulo: string }
export interface FotoGaleria { id: number; img: string; alt: string }
export interface Documento { id: number; titulo: string; ano: string; link: string }

export interface SiteConfig {
  prazoInscricao: string
  telefone: string
  whatsappVendas: string
  /** WhatsApp principal do CAMP (home, botão flutuante, contato). */
  whatsappGeral: string
  /** WhatsApp dos botões "Candidatar-se" das vagas. */
  whatsappVagas: string
  /** Inscrições do SCFV abertas? (também fecham sozinhas quando o prazo passa) */
  scfvAberto: boolean
  instagram: string
  facebook: string
  inscricaoUrl: string
  /** Link do canal/grupo de WhatsApp para avisar de vagas novas (opcional). */
  canalWhatsapp: string
  /** Link do perfil da empresa no Google (avaliações/Maps) (opcional). */
  googlePerfil: string
  depoimentos: Depoimento[]
  parceiros: Parceiro[]
  numeros: Numero[]
  galeria: FotoGaleria[]
  documentos: Documento[]
}

export interface Vaga {
  id: number
  empresa: string
  titulo: string
  area: string
  local: string
  carga: string
  link: string
  ativa: boolean
  capa?: string
  salario?: string
  logo?: string
  nova?: boolean
}

export interface Banner {
  id: number
  desktop: string
  mobile: string
  alt: string
  link: string
  ativo: boolean
}

export const DEFAULT_CONFIG: SiteConfig = {
  prazoInscricao: '30/09/2026',
  telefone: '(62) 3225-2331',
  whatsappVendas: '556281970461',
  whatsappGeral: '5562999382284',
  whatsappVagas: '5562982177536',
  scfvAberto: true,
  instagram: 'https://www.instagram.com/camp_go/',
  facebook: 'https://www.facebook.com/CampGoiania/?locale=pt_BR',
  inscricaoUrl: '',
  canalWhatsapp: '',
  googlePerfil: '',
  depoimentos: [],
  parceiros: [],
  numeros: [],
  galeria: [],
  documentos: [],
}

export const DEFAULT_VAGAS: Vaga[] = [
  { id: 101, empresa: 'Empresa parceira (teste)', titulo: 'Jovem Aprendiz Administrativo', area: 'Administrativo', local: 'Goiânia, GO', carga: '4h/dia · Seg a Sex', nova: true, link: 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', ativa: true },
  { id: 102, empresa: 'Empresa parceira (teste)', titulo: 'Jovem Aprendiz Atendimento ao Cliente', area: 'Comercial', local: 'Goiânia, GO', carga: '4h/dia · Seg a Sex', nova: true, link: 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', ativa: true },
  { id: 103, empresa: 'Empresa parceira (teste)', titulo: 'Jovem Aprendiz Logística', area: 'Logística', local: 'Goiânia, GO', carga: '6h/dia · Seg a Sex', link: 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', ativa: true },
  { id: 104, empresa: 'Empresa parceira (teste)', titulo: 'Jovem Aprendiz Suporte de TI', area: 'Tecnologia', local: 'Goiânia, GO', carga: '4h/dia · Seg a Sex', link: 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', ativa: true },
  { id: 105, empresa: 'Empresa parceira (teste)', titulo: 'Jovem Aprendiz Financeiro', area: 'Financeiro', local: 'Goiânia, GO', carga: '4h/dia · Seg a Sex', link: 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', ativa: true },
  { id: 106, empresa: 'Empresa parceira (teste)', titulo: 'Jovem Aprendiz Marketing', area: 'Marketing', local: 'Goiânia, GO', carga: '4h/dia · Seg a Sex', link: '', ativa: true },
]

export const whatsappLink = (number: string, message?: string) =>
  `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}`

/** Estado das inscrições do SCFV: aberto, prazo e dias restantes (prazo no formato dd/mm/aaaa). */
export function scfvStatus(config: { scfvAberto: boolean; prazoInscricao: string }, now = new Date()) {
  const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(config.prazoInscricao || '')
  let dias: number | null = null
  if (m) {
    // compara só o dia, no horário de Brasília (o servidor pode estar em UTC)
    const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now).split('-').map(Number)
    dias = Math.round((Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1])) - Date.UTC(y, mo - 1, d)) / 86400000)
  }
  const aberto = config.scfvAberto && (dias === null || dias >= 0)
  return { aberto, prazo: config.prazoInscricao, dias }
}

/** Link do botão "Candidatar-se": sempre usa o WhatsApp de vagas quando o link é de WhatsApp (ou está vazio). */
export function vagaHref(v: { titulo: string; link: string }, whatsappVagas: string): string {
  const link = (v.link || '').trim()
  const msg = `Olá! Quero me candidatar à vaga de ${v.titulo}.`
  if (!link) return whatsappLink(whatsappVagas, msg)
  const m = /^https?:\/\/(?:wa\.me\/\d+|api\.whatsapp\.com\/send\?phone=\d+)/i.exec(link)
  if (m) {
    let text = msg
    try { text = new URL(link).searchParams.get('text') || msg } catch { /* usa padrão */ }
    return whatsappLink(whatsappVagas, text)
  }
  return safeUrl(link)
}

export const telLink = (phone: string) => `tel:+55${phone.replace(/\D/g, '')}`

/** Aceita apenas http(s), mailto e tel para links vindos do admin. */
export const safeUrl = (u: string) => (/^(https?:\/\/|mailto:|tel:)/i.test((u || '').trim()) ? u.trim() : '')
/** Aceita http(s) ou caminhos internos (/pagina). */
export const safeLink = (u: string) =>
  /^https?:\/\//i.test((u || '').trim()) || /^\/[\w\-./#?=&%]*$/.test((u || '').trim()) ? u.trim() : ''
