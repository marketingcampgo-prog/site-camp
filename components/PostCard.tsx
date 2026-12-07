import Link from 'next/link'
import type { PostCardData } from '@/lib/posts'
import { formatDate } from '@/lib/posts'

export default function PostCard({ post, priority = false }: { post: PostCardData; priority?: boolean }) {
  return (
    <article className="bcard rv">
      <Link href={`/blog/${post.slug}`} className="bimg" aria-label={post.titulo} tabIndex={-1}>
        {post.capa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.capa} alt={post.capa_alt || post.titulo} loading={priority ? 'eager' : 'lazy'} decoding="async" />
        ) : (
          <span className="bph" aria-hidden="true">CAMP</span>
        )}
      </Link>
      <div className="bb">
        {post.categoria && <span className="vtag">{post.categoria}</span>}
        <h3><Link href={`/blog/${post.slug}`}>{post.titulo}</Link></h3>
        {post.resumo && <p>{post.resumo}</p>}
        <div className="bmeta">
          {post.autor && <span>{post.autor}</span>}
          {post.publicado_em && <time dateTime={post.publicado_em}>{formatDate(post.publicado_em)}</time>}
          <span>{post.leitura} min de leitura</span>
        </div>
      </div>
    </article>
  )
}

/** Primeiro post da lista, em destaque. */
export function FeaturedPost({ post }: { post: PostCardData }) {
  return (
    <article className="bfeat rv">
      <Link href={`/blog/${post.slug}`} className="bimg" aria-label={post.titulo} tabIndex={-1}>
        {post.capa ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.capa} alt={post.capa_alt || post.titulo} loading="eager" decoding="async" />
        ) : (
          <span className="bph" aria-hidden="true">CAMP</span>
        )}
      </Link>
      <div className="bb">
        <span className="vtag">{post.categoria || 'Destaque'}</span>
        <h2><Link href={`/blog/${post.slug}`}>{post.titulo}</Link></h2>
        {post.resumo && <p>{post.resumo}</p>}
        <div className="bmeta">
          {post.autor && <span>{post.autor}</span>}
          {post.publicado_em && <time dateTime={post.publicado_em}>{formatDate(post.publicado_em)}</time>}
          <span>{post.leitura} min de leitura</span>
        </div>
        <Link className="btn" href={`/blog/${post.slug}`}>Ler artigo →</Link>
      </div>
    </article>
  )
}
