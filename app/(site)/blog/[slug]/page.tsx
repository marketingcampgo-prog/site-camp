import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/JsonLd'
import PostCard from '@/components/PostCard'
import { Section } from '@/components/ui'
import { Markdown, plainText } from '@/lib/markdown'
import { formatDate, getPost, getPosts } from '@/lib/posts'
import { absolute, breadcrumbJsonLd } from '@/lib/seo'
import { SITE_NAME, SITE_URL } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

const description = (p: { seo_descricao: string; resumo: string; conteudo: string }) =>
  p.seo_descricao || p.resumo || plainText(p.conteudo, 160)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) return { title: 'Post não encontrado | CAMP Goiânia', robots: { index: false } }
  const title = `${post.seo_titulo || post.titulo} | ${SITE_NAME}`
  const desc = description(post)
  return {
    title: { absolute: title },
    description: desc,
    alternates: { canonical: `/blog/${post.slug}` },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } },
    openGraph: {
      type: 'article',
      locale: 'pt_BR',
      siteName: SITE_NAME,
      title,
      description: desc,
      url: `/blog/${post.slug}`,
      publishedTime: post.publicado_em || undefined,
      modifiedTime: post.atualizado,
      authors: post.autor ? [post.autor] : undefined,
      section: post.categoria || undefined,
      ...(post.capa ? { images: [{ url: post.capa, alt: post.capa_alt || post.titulo }] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description: desc, ...(post.capa ? { images: [post.capa] } : {}) },
  }
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPost(slug)
  if (!post) notFound()

  const related = (await getPosts(12)).filter((p) => p.id !== post.id).slice(0, 3)
  const url = absolute(`/blog/${post.slug}`)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: post.titulo.slice(0, 110),
    description: description(post),
    image: [post.capa || absolute(`/blog/${post.slug}/opengraph-image`)],
    datePublished: post.publicado_em || post.atualizado,
    dateModified: post.atualizado,
    inLanguage: 'pt-BR',
    articleSection: post.categoria || undefined,
    wordCount: post.conteudo.trim().split(/\s+/).length,
    author: post.autor ? { '@type': 'Person', name: post.autor } : { '@id': `${SITE_URL}/#org` },
    publisher: { '@id': `${SITE_URL}/#org` },
  }
  const share = `https://wa.me/?text=${encodeURIComponent(`${post.titulo} ${url}`)}`

  return (
    <>
      <JsonLd data={[jsonLd, breadcrumbJsonLd([['Início', '/inicio'], ['Blog', '/blog'], [post.titulo, `/blog/${post.slug}`]])]} />
      <header className="phero">
        <div className="w">
          <nav className="crumb" aria-label="Você está em">
            <Link href="/inicio">Início</Link> / <Link href="/blog">Blog</Link> / <span aria-current="page">{post.categoria || 'Artigo'}</span>
          </nav>
          <h1>{post.titulo}</h1>
          {post.resumo && <p>{post.resumo}</p>}
          <div className="bmeta hero">
            {post.autor && <span>{post.autor}</span>}
            {post.publicado_em && <time dateTime={post.publicado_em}>{formatDate(post.publicado_em)}</time>}
            <span>{post.leitura} min de leitura</span>
          </div>
        </div>
      </header>

      <Section>
        <article className="art">
          {post.capa && (
            <figure className="acover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.capa} alt={post.capa_alt || post.titulo} fetchPriority="high" decoding="async" />
            </figure>
          )}
          <div className="abody">
            <Markdown source={post.conteudo} />
          </div>
          <div className="ashare">
            <span>Gostou? Compartilhe:</span>
            <a className="btn outline" href={share} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <Link className="btn outline" href="/blog">← Voltar ao blog</Link>
          </div>
        </article>
      </Section>

      {related.length > 0 && (
        <Section className="bg-soft">
          <h2 className="t tc rv" style={{ marginBottom: 32 }}>Leia também</h2>
          <div className="bgrid">{related.map((p) => <PostCard key={p.id} post={p} />)}</div>
        </Section>
      )}

    </>
  )
}
