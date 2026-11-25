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
  icons: { icon: '/assets/logo.svg' },
  formatDetection: { telephone: false },
}

export const viewport: Viewport = {
  themeColor: '#14144F',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.className+=' js'" }} />
        <noscript>
          <style>{'.rv{opacity:1!important;transform:none!important}'}</style>
        </noscript>
      </head>
      <body className="site">{children}</body>
    </html>
  )
}
