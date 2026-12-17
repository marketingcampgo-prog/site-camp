const isDev = process.env.NODE_ENV !== 'production'

// Origem do Supabase (imagens dos banners). Em produção é https; no teste local pode ser http://localhost.
const supabaseOrigin = (() => {
  try {
    return process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : ''
  } catch {
    return ''
  }
})()

const ga = !!process.env.NEXT_PUBLIC_GA_ID

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}${ga ? ' https://www.googletagmanager.com' : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https: ${supabaseOrigin}`.trim(),
  "font-src 'self' data:",
  `connect-src 'self'${ga ? ' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com' : ''}`,
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ')

/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    return [
      // A página inicial oficial é /inicio (mesma URL do site atual, preserva o Google).
      { source: '/', destination: '/inicio', permanent: true },
      { source: '/index', destination: '/inicio', permanent: true },
      // Links antigos com .html passam a mostrar a URL limpa.
      { source: '/:slug(inicio|historia|jovem-aprendiz|contratar-jovem-aprendiz|vagas-jovem-aprendiz|scfv|melhor-idade|contato|criar-curriculo|admin).html', destination: '/:slug', permanent: true },
      { source: '/contrate-um-aprendiz', destination: '/contratar-jovem-aprendiz', permanent: true },
      { source: '/vagas', destination: '/vagas-jovem-aprendiz', permanent: true },
      // Link antigo do curso gratuito (SCFV) → página nova.
      { source: '/curso-gratuito', destination: '/scfv', permanent: true },
      { source: '/curso-gratuito.html', destination: '/scfv', permanent: true },
      { source: '/curriculo', destination: '/criar-curriculo', permanent: true },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/assets/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=86400' }],
      },
      {
        source: '/admin',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
      { source: '/api/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ]
  },
}

export default config
