export const dynamic = 'force-dynamic' // evita que a hospedagem/CDN guarde páginas antigas (vagas excluídas, banners)

import SiteShell from '@/components/SiteShell'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>
}
