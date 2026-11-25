import { notFound, permanentRedirect } from 'next/navigation'
import { slugify } from '@/lib/posts'

/** O blog antigo (Wix) usava /post/título. Redireciona para /blog/título (sem acentos), preservando o Google. */
export default async function OldPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  let decoded = slug
  try { decoded = decodeURIComponent(slug) } catch { /* mantém */ }
  const clean = slugify(decoded)
  if (!clean) notFound()
  permanentRedirect(`/blog/${clean}`)
}
