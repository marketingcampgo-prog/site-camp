import { revalidatePath, revalidateTag } from 'next/cache'
import { SITE_TAG } from './db'

/** Atualiza as páginas públicas na hora (sem esperar o cache de 60 s). */
export function revalidateSite() {
  revalidateTag(SITE_TAG, { expire: 0 })
  revalidatePath('/', 'layout')
}
