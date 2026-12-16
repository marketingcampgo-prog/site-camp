import { conf } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/** Diagnóstico da conexão com o Supabase. Não mostra segredos: só o tipo da chave e o endereço do projeto. */
export async function GET() {
  const c = conf()
  if (!c) {
    return Response.json({ ok: false, problema: 'SUPABASE_URL e/ou SUPABASE_SECRET_KEY não estão definidas no servidor (faça novo deploy depois de salvá-las).' }, { status: 503 })
  }
  const tipo = c.key.startsWith('sb_secret_')
    ? 'sb_secret (correto)'
    : c.key.startsWith('sb_publishable_')
      ? 'sb_publishable (ERRADA: use a chave secreta)'
      : c.key.startsWith('eyJ')
        ? 'JWT antigo (service_role ou anon: precisa ser a service_role)'
        : 'formato desconhecido'
  let host = ''
  try {
    host = new URL(c.url).host
  } catch {
    return Response.json({ ok: false, problema: 'SUPABASE_URL inválida.', tipoChave: tipo }, { status: 500 })
  }
  const headers: Record<string, string> = { apikey: c.key }
  if (c.key.startsWith('eyJ')) headers.Authorization = `Bearer ${c.key}`
  let status = 0
  let detalhe = ''
  try {
    const r = await fetch(`${c.url}/rest/v1/site_config?select=id&limit=1`, { headers, cache: 'no-store' })
    status = r.status
    if (!r.ok) detalhe = (await r.text()).slice(0, 200)
  } catch (e) {
    detalhe = `Sem conexão com ${host}: ${(e as Error).message}`
  }
  const leitura =
    status === 200 ? 'Tudo certo: chave aceita e tabelas encontradas.'
    : status === 401 || status === 403 ? 'Chave recusada pelo projeto: a chave não pertence a esse projeto (host acima) ou foi copiada errada.'
    : status === 404 ? 'Chave aceita, mas a tabela site_config não existe: rode o schema.sql NESTE projeto.'
    : 'Falha ao consultar o projeto.'
  return Response.json({ ok: status === 200, projeto: host, tipoChave: tipo, tamanhoChave: c.key.length, statusSupabase: status, leitura, detalhe }, { status: status === 200 ? 200 : 502 })
}
