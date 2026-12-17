import { handle, json, readJson } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import { HttpError } from '@/lib/supabase'
import { deletePost, getPostAdmin, listPostsAdmin, savePost, slugTaken } from '@/lib/posts'
import { revalidateSite } from '@/lib/revalidate'
import { cleanPost } from '@/lib/validate'

export const dynamic = 'force-dynamic'

/** Blog: perfis Administrador e Blog. GET sem id = lista; GET ?id= = post completo. */
export const GET = handle(async (req) => {
  await requireAuth(req, { role: ['admin', 'blog'] })
  const id = new URL(req.url).searchParams.get('id')
  if (id) {
    const post = await getPostAdmin(Number(id))
    if (!post) throw new HttpError(404, 'Post não encontrado.')
    return json({ post })
  }
  return json({ posts: await listPostsAdmin() })
})

export const PUT = handle(async (req) => {
  const { user } = await requireAuth(req, { mutating: true, role: ['admin', 'blog'] })
  const body = await readJson(req)
  const post = cleanPost(body.post)
  // A assinatura do post é o nome do usuário. O perfil Blog não consegue assinar como outra pessoa.
  const assinatura = (user.nome || '').trim() || user.usuario
  if (user.role === 'blog' || !post.autor.trim()) post.autor = assinatura
  if (await slugTaken(post.slug, post.id)) throw new HttpError(400, 'Já existe um post com esse endereço (slug). Troque o endereço.')
  await savePost(post)
  revalidateSite()
  return json({ post: await getPostAdmin(post.id) })
})

export const DELETE = handle(async (req) => {
  await requireAuth(req, { mutating: true, role: ['admin', 'blog'] })
  const id = Number(new URL(req.url).searchParams.get('id'))
  if (!id) throw new HttpError(400, 'Post inválido.')
  await deletePost(id)
  revalidateSite()
  return json({ ok: true })
})
