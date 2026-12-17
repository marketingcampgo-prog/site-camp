'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/** Animações leves ao rolar: fade + subida. Também anima os números (data-to). Respeita "reduzir movimento". */
export default function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const els = Array.from(document.querySelectorAll<HTMLElement>('.rv:not(.in)'))

    const count = (el: HTMLElement) => {
      const to = Number(el.dataset.to)
      const prefix = el.dataset.p || ''
      const suffix = el.dataset.s || ''
      if (reduce || !Number.isFinite(to)) {
        el.textContent = prefix + to + suffix
        return
      }
      const t0 = performance.now()
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / 1400)
        el.textContent = prefix + Math.round(to * (1 - Math.pow(1 - k, 3))) + suffix
        if (k < 1) requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }

    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach((e) => {
        e.classList.add('in')
        if (e.dataset.to) count(e)
      })
      return
    }

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const el = e.target as HTMLElement
          el.classList.add('in')
          io.unobserve(el)
          if (el.dataset.to) count(el)
        }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    els.forEach((el) => {
      // Atraso escalonado entre irmãos, para entrarem em sequência.
      if (el.parentElement && !el.style.getPropertyValue('--d')) {
        const siblings = Array.from(el.parentElement.children).filter((x) => x.classList.contains('rv'))
        if (siblings.length > 1) el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 0.08}s`)
      }
      io.observe(el)
    })
    return () => io.disconnect()
  }, [pathname])

  return null
}
