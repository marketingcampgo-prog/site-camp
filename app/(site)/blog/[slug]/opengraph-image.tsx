import { ImageResponse } from 'next/og'
import { getPost } from '@/lib/posts'

export const alt = 'Blog do CAMP Goiânia'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** Imagem de compartilhamento automática (WhatsApp, Facebook, LinkedIn) para posts sem capa. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug)
  const titulo = (post?.titulo || 'Blog do CAMP Goiânia').slice(0, 110)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px', color: '#fff', background: 'linear-gradient(120deg,#224D63 0%,#6B1F16 100%)' }}>
        <div style={{ display: 'flex', fontSize: 34, letterSpacing: 6, fontWeight: 700, color: '#FFE5D6' }}>CAMP GOIÂNIA · BLOG</div>
        <div style={{ display: 'flex', fontSize: titulo.length > 70 ? 56 : 68, fontWeight: 700, lineHeight: 1.12 }}>{titulo}</div>
        <div style={{ display: 'flex', fontSize: 30, color: '#FFE5D6' }}>{post?.categoria || 'Jovem Aprendiz em Goiânia'} · campgo.org.br</div>
      </div>
    ),
    size,
  )
}
