import type { SiteConfig } from '@/lib/site'
import { IconFacebook, IconInstagram } from './icons'

const ok = (u: string) => /^https?:\/\//i.test(u)

export default function Social({ config, className = 'social' }: { config: SiteConfig; className?: string }) {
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
    </div>
  )
}
