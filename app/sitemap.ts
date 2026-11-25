import type { MetadataRoute } from 'next'
import { getPostsForSitemap } from '@/lib/posts'
import { SITE_URL } from '@/lib/site'

const pages: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
  ['/inicio', 1.0, 'weekly'],
  ['/jovem-aprendiz', 0.9, 'monthly'],
  ['/contratar-jovem-aprendiz', 0.9, 'monthly'],
  ['/vagas-jovem-aprendiz', 0.9, 'daily'],
  ['/blog', 0.8, 'weekly'],
  ['/criar-curriculo', 0.7, 'monthly'],
  ['/scfv', 0.6, 'monthly'],
  ['/historia', 0.6, 'yearly'],
  ['/melhor-idade', 0.6, 'monthly'],
  ['/contato', 0.6, 'yearly'],
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPostsForSitemap()
  return [
    ...pages.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, priority, changeFrequency })),
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: new Date(p.atualizado),
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    })),
  ]
}
