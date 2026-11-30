import type { Metadata, Viewport } from 'next'
import '@fontsource/quicksand/latin-600.css'
import '@fontsource/quicksand/latin-700.css'
import '@fontsource/open-sans/latin-400.css'
import '@fontsource/open-sans/latin-600.css'
import '@fontsource/open-sans/latin-700.css'
import './globals.css'
import { SITE_NAME, SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: { default: 'Jovem Aprendiz em Goiânia | CAMP Goiânia', template: '%s' },
  icons: {
    icon: [{ url: '/assets/icone-64.png', sizes: '64x64', type: 'image/png' }, { url: '/assets/icone-512.png', sizes: '512x512', type: 'image/png' }],
    apple: '/assets/icone-180.png',
  },
  authors: [{ name: '@thisisnoctra' }],
  creator: '@thisisnoctra',
  formatDetection: { telephone: false },
  // Google Search Console: defina GOOGLE_SITE_VERIFICATION (somente o código) na Vercel.
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
}

export const viewport: Viewport = {
  themeColor: '#224D63',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.className+=' js'" }} />
        <noscript>
          <style>{'.rv{opacity:1!important;transform:none!important}'}</style>
        </noscript>
      </head>
      <body className="site">
        {/* Site desenvolvido por @thisisnoctra */}
        <div hidden dangerouslySetInnerHTML={{ __html: '<!-- Site desenvolvido por @thisisnoctra -->' }} />
        {children}
      </body>
    </html>
  )
}
