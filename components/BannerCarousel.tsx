'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Banner } from '@/lib/site'
import { safeLink } from '@/lib/site'

const INTERVAL = 6000

/**
 * Carrossel de banners.
 * - Largura igual à do logotipo (mesmo container .w da navbar).
 * - Desktop usa a imagem "desktop" (3:1). No celular usa a imagem "celular" (1:1) quando existir.
 * - Se nenhum banner tiver imagem de celular, o celular mostra a imagem desktop inteira (sem cortar).
 */
export default function BannerCarousel({ banners }: { banners: Banner[] }) {
  const n = banners.length
  const [k, setK] = useState(0)
  const [paused, setPaused] = useState(false) // pausa pelo botão
  const [hover, setHover] = useState(false)
  const [reduce, setReduce] = useState(false)
  const touchX = useRef<number | null>(null)

  const go = useCallback((i: number) => setK(((i % n) + n) % n), [n])

  useEffect(() => {
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useEffect(() => {
    if (n < 2 || paused || hover || reduce) return
    const id = setInterval(() => {
      if (!document.hidden) setK((cur) => (cur + 1) % n)
    }, INTERVAL)
    return () => clearInterval(id)
  }, [n, paused, hover, reduce, k])

  if (!n) return null

  const allMobile = banners.every((b) => b.mobile)
  const noMobile = banners.every((b) => !b.mobile)
  const shape = allMobile ? 'sq' : noMobile ? 'wide' : 'mix'

  return (
    <section className="bn" id="banners" aria-label="Destaques">
      <div className="bnfull">
        <div
          className={`bnc ${shape}`}
          role="region"
          aria-roledescription="carrossel"
          aria-label="Banners em destaque"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current == null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            touchX.current = null
            if (Math.abs(dx) > 40) go(k + (dx < 0 ? 1 : -1))
          }}
        >
          <div aria-live={paused || reduce ? 'polite' : 'off'}>
            {banners.map((b, i) => {
              const link = safeLink(b.link)
              const picture = (
                <picture>
                  {b.mobile && <source media="(max-width:700px)" srcSet={b.mobile} />}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.desktop}
                    alt={b.alt}
                    decoding="async"
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : 'auto'}
                  />
                </picture>
              )
              const external = /^https?:/.test(link)
              return (
                <div
                  key={b.id}
                  className={`bs${i === k ? ' on' : ''}${b.mobile ? '' : ' nm'}`}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} de ${n}`}
                  aria-hidden={i === k ? undefined : true}
                >
                  {!link ? (
                    picture
                  ) : external ? (
                    <a href={link} target="_blank" rel="noopener noreferrer" tabIndex={i === k ? 0 : -1}>
                      {picture}
                    </a>
                  ) : (
                    <Link href={link} tabIndex={i === k ? 0 : -1}>
                      {picture}
                    </Link>
                  )}
                </div>
              )
            })}
          </div>

          {n > 1 && (
            <>
              <button type="button" className="bar-b pv" aria-label="Banner anterior" onClick={() => go(k - 1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <button type="button" className="bar-b nx" aria-label="Próximo banner" onClick={() => go(k + 1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
              <div className="dots">
                {banners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    className={i === k ? 'on' : ''}
                    aria-label={`Ir para o banner ${i + 1}`}
                    aria-current={i === k}
                    onClick={() => go(i)}
                  />
                ))}
                {!reduce && (
                  <button
                    type="button"
                    className="pp"
                    aria-label={paused ? 'Retomar rotação dos banners' : 'Pausar rotação dos banners'}
                    onClick={() => setPaused((p) => !p)}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h3v14H7zM14 5h3v14h-3z" />}
                    </svg>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
