import { HttpError, storagePublicPrefix } from './supabase'
import { DEFAULT_CONFIG, type Banner, type SiteConfig, type Vaga } from './site'

const bad = (msg: string) => new HttpError(400, msg)

export const str = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max)

const httpUrl = (v: unknown, label: string) => {
  const s = str(v, 500)
  if (s === '' || /^https?:\/\/[^\s]+$/i.test(s)) return s
  throw bad(`Link inválido: ${label} (use https://...)`)
}

const linkOrPath = (v: unknown, label: string) => {
  const s = str(v, 500)
  if (s === '' || /^https?:\/\/[^\s]+$/i.test(s) || /^\/[\w\-./#?=&%]*$/.test(s)) return s
  throw bad(`Link inválido: ${label}`)
}

const imageUrl = (v: unknown, label: string) => {
  const s = str(v, 500)
  const prefix = storagePublicPrefix()
  if (s === '' || /^https:\/\/[^\s]+$/i.test(s) || (prefix && s.startsWith(prefix)) || /^\/assets\/[\w./-]+$/.test(s)) return s
  throw bad(`Endereço de imagem inválido: ${label} (use https://)`)
}

const whatsapp = (v: unknown, label: string) => {
  const s = str(v, 25).replace(/\D/g, '')
  if (/^\d{10,15}$/.test(s)) return s
  throw bad(`WhatsApp inválido: ${label} (somente números, com 55 + DDD, ex.: 5562999999999)`)
}

type Obj = Record<string, unknown>
const obj = (v: unknown): Obj => (v && typeof v === 'object' ? (v as Obj) : {})

export function cleanConfig(input: unknown): SiteConfig {
  const c = obj(input)
  return {
    prazoInscricao: str(c.prazoInscricao, 40),
    telefone: str(c.telefone, 30),
    whatsappVendas: whatsapp(c.whatsappVendas, 'vendas'),
    whatsappGeral: whatsapp(c.whatsappGeral, 'geral'),
    whatsappVagas: whatsapp(c.whatsappVagas || DEFAULT_CONFIG.whatsappVagas, 'vagas'),
    scfvAberto: c.scfvAberto !== false,
    instagram: httpUrl(c.instagram, 'Instagram'),
    facebook: httpUrl(c.facebook, 'Facebook'),
    inscricaoUrl: httpUrl(c.inscricaoUrl, 'formulário de inscrição'),
    canalWhatsapp: httpUrl(c.canalWhatsapp, 'canal de WhatsApp'),
    googlePerfil: httpUrl(c.googlePerfil, 'perfil no Google'),
    depoimentos: list(c.depoimentos, 30, 'depoimentos', (d, i) => ({
      id: Number(d.id) || Date.now() + i,
      nome: str(d.nome, 80),
      papel: str(d.papel, 100),
      texto: str(d.texto, 600),
      foto: imageUrl(d.foto, 'foto do depoimento'),
    })).filter((d) => d.nome && d.texto),
    parceiros: list(c.parceiros, 60, 'parceiros', (d, i) => ({
      id: Number(d.id) || Date.now() + i,
      nome: str(d.nome, 80),
      logo: imageUrl(d.logo, 'logo do parceiro'),
      link: httpUrl(d.link, 'site do parceiro'),
    })).filter((d) => d.nome),
    numeros: list(c.numeros, 8, 'números', (d, i) => ({
      id: Number(d.id) || Date.now() + i,
      valor: str(d.valor, 20),
      rotulo: str(d.rotulo, 60),
    })).filter((d) => d.valor && d.rotulo),
    galeria: list(c.galeria, 60, 'galeria', (d, i) => ({
      id: Number(d.id) || Date.now() + i,
      img: imageUrl(d.img, 'foto da galeria'),
      alt: str(d.alt, 160),
    })).filter((d) => d.img),
    documentos: list(c.documentos, 100, 'documentos', (d, i) => ({
      id: Number(d.id) || Date.now() + i,
      titulo: str(d.titulo, 140),
      ano: str(d.ano, 10),
      link: httpUrl(d.link, 'link do documento'),
    })).filter((d) => d.titulo && d.link),
  }
}

function list<T>(v: unknown, max: number, label: string, map: (o: Obj, i: number) => T): T[] {
  if (v === undefined || v === null) return []
  if (!Array.isArray(v) || v.length > max) throw bad(`Lista inválida: ${label} (máximo ${max})`)
  return v.map((x, i) => map(obj(x), i))
}

export function cleanVagas(input: unknown): Vaga[] {
  if (!Array.isArray(input) || input.length > 200) throw bad('Lista de vagas inválida')
  return input.map((raw, i) => {
    const v = obj(raw)
    return {
      id: Number(v.id) || Date.now() + i,
      empresa: str(v.empresa, 120),
      titulo: str(v.titulo, 120),
      area: str(v.area, 60),
      local: str(v.local, 100),
      carga: str(v.carga, 80),
      link: httpUrl(v.link, `link da vaga ${i + 1}`),
      ativa: v.ativa !== false,
      salario: str(v.salario, 60),
      logo: imageUrl(v.logo, `logo da vaga ${i + 1}`),
      nova: v.nova === true,
      capa: imageUrl(v.capa, `capa da vaga ${i + 1}`),
    }
  })
}

export function cleanBanners(input: unknown): Banner[] {
  if (!Array.isArray(input) || input.length > 20) throw bad('Lista de banners inválida (máximo 20)')
  return input.map((raw, i) => {
    const b = obj(raw)
    const banner: Banner = {
      id: Number(b.id) || Date.now() + i,
      desktop: imageUrl(b.desktop, `banner ${i + 1} (desktop)`),
      mobile: imageUrl(b.mobile, `banner ${i + 1} (celular)`),
      alt: str(b.alt, 200),
      link: linkOrPath(b.link, `link do banner ${i + 1}`),
      ativo: b.ativo !== false,
    }
    if (!banner.desktop) throw bad(`O banner ${i + 1} precisa de uma imagem para desktop.`)
    return banner
  })
}

/* ---------- Blog ---------- */
import { readingMinutes, slugify, type Post } from './posts'

export function cleanPost(input: unknown): Omit<Post, 'atualizado'> {
  const p = obj(input)
  const titulo = str(p.titulo, 160)
  if (!titulo) throw bad('Escreva o título do post.')
  const slug = slugify(str(p.slug, 120) || titulo)
  if (!slug) throw bad('Endereço (slug) inválido.')
  const conteudo = String(p.conteudo ?? '').slice(0, 100000)
  const publicado = p.publicado === true
  let publicado_em: string | null = null
  if (p.publicado_em) {
    const d = new Date(String(p.publicado_em))
    if (Number.isNaN(d.getTime())) throw bad('Data de publicação inválida.')
    publicado_em = d.toISOString()
  }
  if (publicado && !publicado_em) publicado_em = new Date().toISOString()
  return {
    id: Number(p.id) || Date.now(),
    slug,
    titulo,
    resumo: str(p.resumo, 320),
    conteudo,
    capa: imageUrl(p.capa, 'capa do post'),
    capa_alt: str(p.capa_alt, 200),
    categoria: str(p.categoria, 40),
    autor: str(p.autor, 80),
    publicado,
    publicado_em,
    seo_titulo: str(p.seo_titulo, 70),
    seo_descricao: str(p.seo_descricao, 170),
    leitura: readingMinutes(conteudo),
  }
}
