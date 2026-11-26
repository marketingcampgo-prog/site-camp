'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { SiteConfig } from '@/lib/site'
import { telLink, whatsappLink } from '@/lib/site'
import { IconBulb, IconChevron, IconHeart, IconMega, IconPeople, IconPhone, IconUser, IconWhatsapp } from './icons'
import Social from './Social'

const PROGRAM_PATHS = ['/jovem-aprendiz', '/scfv', '/melhor-idade']
const DESKTOP = '(min-width: 1101px)'

export default function Navbar({ config }: { config: SiteConfig }) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [progress, setProgress] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const megaRef = useRef<HTMLLIElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Barra encolhe ao rolar + linha de progresso de leitura.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
      const h = document.documentElement.scrollHeight - window.innerHeight
      setProgress(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Fecha menus ao trocar de página.
  useEffect(() => {
    setMenuOpen(false)
    setMegaOpen(false)
  }, [pathname])

  // Bloqueia a rolagem da página com o menu lateral aberto (celular).
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  // Esc fecha; clique fora fecha o submenu; ao voltar para desktop fecha o menu lateral.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false)
        setMenuOpen(false)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false)
    }
    const mq = window.matchMedia(DESKTOP)
    const onMq = (e: MediaQueryListEvent) => e.matches && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    document.addEventListener('click', onClick)
    mq.addEventListener('change', onMq)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('click', onClick)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  const hoverOpen = useCallback(() => {
    if (!window.matchMedia(DESKTOP).matches) return
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setMegaOpen(true)
  }, [])
  const hoverClose = useCallback(() => {
    if (!window.matchMedia(DESKTOP).matches) return
    closeTimer.current = setTimeout(() => setMegaOpen(false), 140)
  }, [])

  const on = (path: string) => (pathname === path ? { className: 'on', 'aria-current': 'page' as const } : {})
  const programActive = PROGRAM_PATHS.includes(pathname)

  return (
    <>
      <a className="skip" href="#main">Ir para o conteúdo</a>

      <div className="topbar no-print">
        <div className="w">
          <a href={telLink(config.telefone)}><IconPhone width={14} height={14} /> {config.telefone}</a>
          <a href={whatsappLink(config.whatsappGeral, 'Olá! Gostaria de falar com o CAMP Goiânia.')} target="_blank" rel="noopener noreferrer">
            <IconWhatsapp width={14} height={14} /> WhatsApp
          </a>
          <span className="tb-end">Aprendizagem profissional em Goiânia desde 1973</span>
        </div>
      </div>

      <header className={`nav no-print${scrolled ? ' sc' : ''}`} id="nav">
        <div className="bar">
          <Link className="logo" href="/inicio" aria-label="CAMP Goiânia - página inicial">
            <Image src="/assets/logo-branco-curto.png" alt="CAMP Goiânia" width={146} height={52} priority />
          </Link>

          <button
            type="button"
            className="burger"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
          <div className={`ov${menuOpen ? ' open' : ''}`} onClick={() => setMenuOpen(false)} />

          <nav className={`menu${menuOpen ? ' open' : ''}`} id="menu" aria-label="Principal">
            <ul>
              <li><Link href="/inicio" {...on('/inicio')}>Início</Link></li>
              <li><Link href="/historia" {...on('/historia')}>História</Link></li>
              <li
                ref={megaRef}
                className={`has-mega${megaOpen ? ' open' : ''}`}
                onMouseEnter={hoverOpen}
                onMouseLeave={hoverClose}
              >
                <button
                  type="button"
                  className={`mt${programActive ? ' on' : ''}`}
                  aria-haspopup="true"
                  aria-expanded={megaOpen}
                  onClick={() => setMegaOpen((o) => !o)}
                >
                  Programas <IconChevron className="chev" />
                </button>
                <div className="mega">
                  <div className="mcol">
                    <h3><IconBulb /> Programas e Projetos</h3>
                    <Link href="/jovem-aprendiz">
                      <i><IconUser /></i>
                      <span><b>Jovem Aprendiz</b><small>Formação e primeiro emprego</small></span>
                    </Link>
                    <Link href="/scfv">
                      <i><IconPeople /></i>
                      <span><b>Serviço de Convivência e Fortalecimento de Vínculos</b><small>Curso gratuito para jovens de 15 a 17 anos</small></span>
                    </Link>
                    <Link href="/melhor-idade">
                      <i><IconHeart /></i>
                      <span><b>Melhor Idade</b><small>Oficinas, autonomia e bem-estar</small></span>
                    </Link>
                  </div>
                  <div className="mside">
                    <h3><IconMega /> Acesso rápido</h3>
                    <Link href="/scfv#inscricao">Inscrições abertas</Link>
                    <Link href="/vagas-jovem-aprendiz">Vagas de jovem aprendiz</Link>
                    <Link href="/criar-curriculo">Criar currículo grátis</Link>
                    <Link href="/contratar-jovem-aprendiz">Contratar jovem aprendiz</Link>
                  </div>
                </div>
              </li>
              <li><Link href="/vagas-jovem-aprendiz" {...on('/vagas-jovem-aprendiz')}>Vagas</Link></li>
              <li><Link href="/blog" className={pathname.startsWith('/blog') ? 'on' : undefined} aria-current={pathname.startsWith('/blog') ? 'page' : undefined}>Blog</Link></li>
              <li><Link href="/contato" {...on('/contato')}>Contato</Link></li>
            </ul>

            <Social config={config} />

            <div className="ctas">
              <Link className="btn nb-line" href="/scfv#inscricao"><i className="dot" />Inscrições Abertas</Link>
              <Link className="btn nb-fill" href="/contratar-jovem-aprendiz">Contrate um Aprendiz</Link>
            </div>
          </nav>
        </div>
        <div className="prog" style={{ transform: `scaleX(${progress / 100})` }} aria-hidden="true" />
      </header>
    </>
  )
}
