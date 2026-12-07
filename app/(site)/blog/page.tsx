import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import PostCard, { FeaturedPost } from '@/components/PostCard'
import { PageHero, Section } from '@/components/ui'
import { getPosts } from '@/lib/posts'
import { absolute, breadcrumbJsonLd, pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata({
  title: 'Blog do CAMP Goiânia: Dicas para Jovem Aprendiz e Empresas',
  description: 'Artigos do CAMP Goiânia sobre como ser jovem aprendiz, como contratar jovem aprendiz, primeiro emprego, carreira e aprendizagem profissional.',
  path: '/blog',
})

export default async function Blog() {
  const posts = await getPosts()
  const list = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Blog do CAMP Goiânia',
    url: absolute('/blog'),
    blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.titulo, url: absolute(`/blog/${p.slug}`), datePublished: p.publicado_em || undefined })),
  }
  return (
    <>
      <JsonLd data={[breadcrumbJsonLd([['Início', '/inicio'], ['Blog', '/blog']]), list]} />
      <PageHero
        crumbs={[['Início', '/inicio'], ['Blog', '/blog']]}
        title="Blog do CAMP Goiânia"
        text="Dicas, novidades e histórias sobre jovem aprendiz, primeiro emprego e aprendizagem profissional em Goiânia."
      />
      <Section>
        {posts.length ? (
          <>
          {posts.length > 1 && <FeaturedPost post={posts[0]} />}
          <div className="bgrid">
            {(posts.length > 1 ? posts.slice(1) : posts).map((p, i) => <PostCard key={p.id} post={p} priority={i < 3} />)}
          </div>
          </>
        ) : (
          <p className="empty">
            Ainda não há publicações. Enquanto isso, veja <Link href="/jovem-aprendiz"><b>como ser jovem aprendiz</b></Link> ou{' '}
            <Link href="/contratar-jovem-aprendiz"><b>como contratar jovem aprendiz</b></Link>.
          </p>
        )}
      </Section>
    </>
  )
}
