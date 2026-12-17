/** Chamadas à API do painel. O token CSRF vem do servidor após o login. */
export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
  }
}

let csrf = ''
export const setCsrf = (v: string) => { csrf = v }

export async function api<T = Record<string, unknown>>(path: string, method = 'GET', data?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(csrf ? { 'X-CSRF-Token': csrf } : {}) },
    body: data === undefined ? undefined : JSON.stringify(data),
  })
  return parse<T>(res)
}

export async function uploadImage(blob: Blob): Promise<string> {
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': blob.type, 'X-CSRF-Token': csrf },
    body: blob,
  })
  return (await parse<{ url: string }>(res)).url
}

async function parse<T>(res: Response): Promise<T> {
  let json: Record<string, unknown> = {}
  try { json = await res.json() } catch { /* corpo vazio */ }
  if (!res.ok) throw new ApiError(String(json.erro || `Erro ${res.status}`), res.status)
  return json as T
}

/** Reduz a imagem no navegador (largura máxima) e converte para JPEG antes de enviar. */
export function resizeImage(file: File, maxWidth: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const k = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * k)
      canvas.height = Math.round(img.height * k)
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(
        (b) => { URL.revokeObjectURL(url); b ? resolve(b) : reject(new Error('Não foi possível processar a imagem.')) },
        'image/jpeg',
        0.86,
      )
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Arquivo de imagem inválido.')) }
    img.src = url
  })
}
