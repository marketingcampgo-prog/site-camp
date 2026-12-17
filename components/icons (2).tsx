import type { ReactNode } from 'react'

type P = { className?: string; width?: number; height?: number }
const S = (paths: ReactNode, sw = 2) =>
  function Icon({ className, width, height }: P) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className} width={width} height={height}>
        {paths}
      </svg>
    )
  }

export const IconUser = S(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.5 3.6-7 8-7s8 2.5 8 7" /></>)
export const IconCase = S(<><rect x="2.5" y="7.5" width="19" height="12.5" rx="2" /><path d="M8.5 7.5V5.5a2 2 0 012-2h3a2 2 0 012 2v2M2.5 13.5h19" /></>)
export const IconBars = S(<path d="M4 20V10M12 20V4M20 20v-7" />)
export const IconPin = S(<><path d="M12 21s-7-4.6-7-10a7 7 0 0114 0c0 5.4-7 10-7 10Z" /><circle cx="12" cy="11" r="2.4" /></>)
export const IconDoc = S(<><path d="M4 19V6a2 2 0 012-2h9l5 5v10a2 2 0 01-2 2H6a2 2 0 01-2-2Z" /><path d="M14 4v5h5" /></>)
export const IconPeople = S(<><circle cx="8" cy="8" r="3" /><path d="M2 20c0-3.5 2.7-5.5 6-5.5s6 2 6 5.5" /><circle cx="18" cy="9" r="2.4" /><path d="M14.5 20c0-2.6 1.6-4.2 4-4.2s4 1.6 4 4.2" /></>)
export const IconShield = S(<><path d="M12 3l7 3v6c0 5-3 8-7 9-4-1-7-4-7-9V6Z" /><path d="M9 12l2 2 4-4" /></>)
export const IconPlus = S(<><circle cx="12" cy="12" r="9" /><path d="M8 12h8M12 8v8" /></>)
export const IconNet = S(<><circle cx="6" cy="6" r="2" /><circle cx="18" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><path d="M6 8v4l6 6M18 8v4l-6 6" /></>)
export const IconStar = S(<path d="M12 3l2.5 6.5L21 11l-6.5 2.5L12 21l-2.5-7.5L3 11l6.5-1.5z" />)
export const IconFamily = S(<path d="M4 21v-6a4 4 0 014-4h8a4 4 0 014 4v6M8 11V7a4 4 0 118 0v4" />)
export const IconPhone = S(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />)
export const IconWhatsapp = ({ className, width, height }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" className={className} width={width} height={height}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)
export const IconHeart = S(<path d="M12 21C7 17 3 13.5 3 9a5 5 0 019-3 5 5 0 019 3c0 4.5-4 8-9 12Z" />)
export const IconBulb = S(<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z" />, 1.7)
export const IconMega = S(<path d="M3 11v2a1 1 0 001 1h2l7 4V6L6 10H4a1 1 0 00-1 1zM17 9a4 4 0 010 6" />, 1.7)
export const IconClock = S(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></>)
export const IconArrowUp = S(<path d="M12 19V5M5 12l7-7 7 7" />, 2.4)
export const IconChevron = S(<path d="M6 9l6 6 6-6" />, 2.4)
export const IconMail = S(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>)

export const IconInstagram = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v10a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H7zm5 3.5a4.5 4.5 0 110 9 4.5 4.5 0 010-9zm0 2a2.5 2.5 0 100 5 2.5 2.5 0 000-5zM17.5 6a1 1 0 110 2 1 1 0 010-2z" />
  </svg>
)
export const IconFacebook = ({ className }: P) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M14 8V6.2c0-.8.2-1.2 1.3-1.2H17V2h-2.7C11.4 2 10 3.7 10 6v2H7.5v3H10v11h4V11h2.6l.4-3H14z" />
  </svg>
)
