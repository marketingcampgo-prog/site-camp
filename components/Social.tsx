import type { SiteConfig } from '@/lib/site'
import { whatsappLink } from '@/lib/site'
import { IconFacebook, IconInstagram, IconWhatsapp } from './icons'

const ok = (u: string) => /^https?:\/\//i.test(u)

export default function Social({ config, className = 'social', whatsapp = false }: { config: SiteConfig; className?: string; whatsapp?: boolean }) {
  return (
    <div className={className}>
      {ok(config.instagram) && (
        <a href={config.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram do CAMP Goiânia">
          <IconInstagram />
        </a>
      )}
      {ok(config.facebook) && (
        <a href={config.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook do CAMP Goiânia">
          <IconFacebook />
        </a>
      )}
      {whatsapp && config.whatsappGeral && (
        <a href={whatsappLink(config.whatsappGeral, 'Olá! Gostaria de falar com o CAMP Goiânia.')} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp do CAMP Goiânia">
          <IconWhatsapp />
        </a>
      )}
    </div>
  )
}
