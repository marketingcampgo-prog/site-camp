'use client'

import Script from 'next/script'
import { useEffect, useState } from 'react'

const GA = process.env.NEXT_PUBLIC_GA_ID || ''

/** Google Analytics só carrega depois do "Aceitar" (LGPD). Sem NEXT_PUBLIC_GA_ID, não aparece nada. */
export default function AnalyticsConsent() {
  const [choice, setChoice] = useState<'yes' | 'no' | null | undefined>(undefined)

  useEffect(() => {
    try {
      const v = localStorage.getItem('camp_ga')
      setChoice(v === 'yes' || v === 'no' ? v : null)
    } catch { setChoice(null) }
  }, [])

  if (!GA || !/^[\w-]+$/.test(GA) || choice === undefined) return null
  const set = (v: 'yes' | 'no') => {
    try { localStorage.setItem('camp_ga', v) } catch { /* ignora */ }
    setChoice(v)
  }
  return (
    <>
      {choice === 'yes' && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${GA}',{anonymize_ip:true});`}</Script>
        </>
      )}
      {choice === null && (
        <div className="cookie no-print" role="dialog" aria-label="Aviso de cookies">
          <p>Usamos cookies de estatística (Google Analytics) para melhorar o site. Veja a <a href="/privacidade">política de privacidade</a>.</p>
          <div>
            <button type="button" className="btn" onClick={() => set('yes')}>Aceitar</button>
            <button type="button" className="btn outline" onClick={() => set('no')}>Recusar</button>
          </div>
        </div>
      )}
    </>
  )
}
