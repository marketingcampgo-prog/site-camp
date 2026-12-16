import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

/** Rastreadores de IA / assistentes (treino e busca) liberados de forma explícita. */
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bingbot']

export default function robots(): MetadataRoute.Robots {
  // Site em teste (SITE_NOINDEX=1): pede aos buscadores que não indexem nada.
  if (process.env.SITE_NOINDEX === '1') return { rules: [{ userAgent: '*', disallow: '/' }] }
  const block = ['/admin', '/api/']
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: block },
      { userAgent: AI_BOTS, allow: '/', disallow: block },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
