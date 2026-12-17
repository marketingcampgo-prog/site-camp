'use client'

import { usePathname } from 'next/navigation'
import { useEffect } from 'react'

const send = (body: Record<string, string>) => {
  try {
    const data = JSON.stringify(body)
    if (!navigator.sendBeacon?.('/api/m', new Blob([data], { type: 'application/json' }))) {
      fetch('/api/m', { method: 'POST', body: data, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {})
    }
  } catch { /* contador nunca quebra o site */ }
}

/** Contador anônimo de visitas e cliques (sem cookies, sem IP). Respeita "Não rastrear". */
export default function Metrics() {
  const pathname = usePathname()
  const dnt = typeof navigator !== 'undefined' && navigator.doNotTrack === '1'

  useEffect(() => {
    if (!dnt) send({ p: pathname })
  }, [pathname, dnt])

  useEffect(() => {
    if (dnt) return
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null
      const tracked = el?.closest<HTMLElement>('[data-track]')
      if (tracked) return send({ c: tracked.dataset.track || '' })
      const a = el?.closest<HTMLAnchorElement>('a[href]')
      if (a && /^https:\/\/(wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com)\//.test(a.href)) send({ c: 'whatsapp' })
    }
    document.addEventListener('click', onClick, { passive: true })
    return () => document.removeEventListener('click', onClick)
  }, [dnt])

  return null
}
