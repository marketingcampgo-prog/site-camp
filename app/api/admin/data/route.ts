import { revalidatePath, revalidateTag } from 'next/cache'
import { handle, json, readJson } from '@/lib/api'
import { requireAuth } from '@/lib/auth'
import { HttpError } from '@/lib/supabase'
import { SITE_TAG, getAdminContent, saveBanners, saveConfig, saveVagas } from '@/lib/db'
import { cleanBanners, cleanConfig, cleanVagas } from '@/lib/validate'

export const dynamic = 'force-dynamic'

/** GET/PUT do conteúdo. Perfil "admin": tudo. Perfil "vagas": somente as vagas. */
export const GET = handle(async (req) => {
  const { user, csrf } = await requireAuth(req)
  const content = await getAdminContent()
  const base = { usuario: user.usuario, role: user.role, csrf, vagas: content.vagas }
  return json(user.role === 'admin' ? { ...base, config: content.config, banners: content.banners } : base)
})

export const PUT = handle(async (req) => {
  const { user } = await requireAuth(req, { mutating: true })
  const body = await readJson(req)
  const vagas = cleanVagas(body.vagas)

  if (user.role === 'admin') {
    if (body.config === undefined || body.banners === undefined) throw new HttpError(400, 'Dados incompletos.')
    const config = cleanConfig(body.config)
    const banners = cleanBanners(body.banners)
    await Promise.all([saveConfig(config), saveBanners(banners), saveVagas(vagas)])
    revalidate()
    return json({ ok: true, vagas, config, banners })
  }

  // Perfil "vagas": o servidor ignora config e banners, mesmo que alguém envie por fora da tela.
  await saveVagas(vagas)
  revalidate()
  return json({ ok: true, vagas })
})

/** Atualiza as páginas públicas na hora (sem esperar o cache de 60 s). */
function revalidate() {
  revalidateTag(SITE_TAG, { expire: 0 })
  revalidatePath('/', 'layout')
}
