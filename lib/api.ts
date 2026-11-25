import { NextResponse } from 'next/server'
import { HttpError } from './supabase'

export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json()
    return b && typeof b === 'object' ? (b as Record<string, unknown>) : {}
  } catch {
    throw new HttpError(400, 'JSON inválido')
  }
}

/** Converte qualquer erro em resposta JSON padronizada ({ erro }). */
export function handle(fn: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      return await fn(req)
    } catch (e) {
      if (e instanceof HttpError) return json({ erro: e.message }, e.status)
      console.error(e)
      return json({ erro: 'Erro interno' }, 500)
    }
  }
}
