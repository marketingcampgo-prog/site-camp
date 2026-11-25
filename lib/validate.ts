import { HttpError, storagePublicPrefix } from './supabase'
import type { Banner, SiteConfig, Vaga } from './site'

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
  if (s === '' || /^https:\/\/[^\s]+$/i.test(s) || (prefix && s.startsWith(prefix))) return s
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
    instagram: httpUrl(c.instagram, 'Instagram'),
    facebook: httpUrl(c.facebook, 'Facebook'),
    inscricaoUrl: httpUrl(c.inscricaoUrl, 'formulário de inscrição'),
  }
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
