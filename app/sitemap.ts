import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

const pages: [string, number, MetadataRoute.Sitemap[number]['changeFrequency']][] = [
  ['/inicio', 1.0, 'weekly'],
  ['/jovem-aprendiz', 0.9, 'monthly'],
  ['/contratar-jovem-aprendiz', 0.9, 'monthly'],
  ['/vagas-jovem-aprendiz', 0.9, 'daily'],
  ['/criar-curriculo', 0.7, 'monthly'],
  ['/scfv', 0.6, 'monthly'],
  ['/historia', 0.6, 'yearly'],
  ['/melhor-idade', 0.6, 'monthly'],
  ['/contato', 0.6, 'yearly'],
]

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(([path, priority, changeFrequency]) => ({ url: `${SITE_URL}${path}`, priority, changeFrequency }))
}
