import { IconInstagram } from './icons'
import type { SiteConfig } from '@/lib/site'

/** Faixa pequena de convite para seguir o CAMP no Instagram. */
export default function InstagramStrip({ config }: { config: SiteConfig }) {
  if (!/^https?:\/\//.test(config.instagram)) return null
  let handle = '@camp_go'
  try {
    const seg = new URL(config.instagram).pathname.split('/').filter(Boolean)[0]
    if (seg) handle = `@${seg}`
  } catch { /* mantém o padrão */ }
  return (
    <section className="igstrip" aria-label="Instagram do CAMP Goiânia">
      <div className="w">
        <div className="igbox rv">
          <span className="igic" aria-hidden="true"><IconInstagram /></span>
          <p><b>Siga o CAMP no Instagram</b><span>Novidades, vagas e bastidores do dia a dia. {handle}</span></p>
          <a className="btn outline" href={config.instagram} target="_blank" rel="noopener noreferrer">Seguir {handle}</a>
        </div>
      </div>
    </section>
  )
}
