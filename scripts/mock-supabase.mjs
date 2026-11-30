#!/usr/bin/env node
/**
 * Supabase "de mentira" para testar o site localmente, sem criar projeto.
 * Entende só o que o site usa (PostgREST: select/order/eq/not.in/not.is + upsert; Storage: upload e leitura).
 *
 *   node scripts/mock-supabase.mjs            (porta 54321)
 *   SUPABASE_URL=http://localhost:54321 SUPABASE_SECRET_KEY=mock npm run dev
 */
import http from 'node:http'

const PORT = Number(process.env.PORT || 54321)
const PK = { site_config: 'id', vagas: 'id', banners: 'id', admin_users: 'id', login_attempts: 'key', posts: 'id', leads: 'id', stats: 'id' }
const db = Object.fromEntries(Object.keys(PK).map((t) => [t, []]))
const files = new Map()

db.site_config.push({ id: 1, data: {}, updated_at: new Date().toISOString() })

const coerce = (v) => (v !== '' && !Number.isNaN(Number(v)) ? Number(v) : v)

function matches(row, key, expr) {
  const val = row[key]
  if (expr.startsWith('eq.')) return String(val) === decodeURIComponent(expr.slice(3))
  if (expr.startsWith('neq.')) return String(val) !== decodeURIComponent(expr.slice(4))
  if (expr === 'not.is.null') return val !== null && val !== undefined
  if (expr.startsWith('not.in.(')) {
    const list = expr.slice(8, -1).split(',').map((x) => String(coerce(x.replace(/^"|"$/g, ''))))
    return !list.includes(String(val))
  }
  if (expr.startsWith('gte.')) { const x = expr.slice(4); return Number.isNaN(Number(x)) ? String(val) >= x : Number(val) >= Number(x) }
  return true
}

const send = (res, code, body, headers = {}) => {
  res.writeHead(code, { 'Content-Type': 'application/json', ...headers })
  res.end(body === undefined ? undefined : typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body))
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x')
  const chunks = []
  for await (const c of req) chunks.push(c)
  const raw = Buffer.concat(chunks)

  const rest = /^\/rest\/v1\/(\w+)$/.exec(url.pathname)
  if (rest) {
    const table = rest[1]
    if (!db[table]) return send(res, 404, { message: 'tabela inexistente' })
    const filters = [...url.searchParams].filter(([k]) => !['select', 'order', 'on_conflict', 'limit'].includes(k))
    const pick = (rows) => rows.filter((r) => filters.every(([k, v]) => matches(r, k, v)))

    if (req.method === 'GET') {
      let rows = pick(db[table])
      const order = url.searchParams.get('order')
      if (order) {
        const [col, dir] = order.split('.')
        rows = [...rows].sort((a, b) => (a[col] > b[col] ? 1 : a[col] < b[col] ? -1 : 0) * (dir === 'desc' ? -1 : 1))
      }
      return send(res, 200, rows)
    }
    if (req.method === 'POST') {
      const body = JSON.parse(raw.toString() || '{}')
      for (const item of Array.isArray(body) ? body : [body]) {
        const key = PK[table]
        const i = db[table].findIndex((r) => String(r[key]) === String(item[key]))
        if (table === 'admin_users' && db[table].some((r) => r.usuario === item.usuario && r.id !== item.id)) return send(res, 409, { message: 'usuario duplicado' })
        if (table === 'posts' && db[table].some((r) => r.slug === item.slug && r.id !== item.id)) return send(res, 409, { message: 'slug duplicado' })
        if (i >= 0) db[table][i] = { ...db[table][i], ...item }
        else db[table].push(item)
      }
      return send(res, 201)
    }
    if (req.method === 'PATCH') {
      const body = JSON.parse(raw.toString() || '{}')
      for (const r of pick(db[table])) Object.assign(r, body)
      return send(res, 204)
    }
    if (req.method === 'DELETE') {
      const del = new Set(pick(db[table]))
      db[table] = db[table].filter((r) => !del.has(r))
      return send(res, 204)
    }
  }

  const up = /^\/storage\/v1\/object\/banners\/(.+)$/.exec(url.pathname)
  if (up && req.method === 'POST') {
    files.set(up[1], { type: req.headers['content-type'], data: raw })
    return send(res, 200, { Key: `banners/${up[1]}` })
  }
  const pub = /^\/storage\/v1\/object\/public\/banners\/(.+)$/.exec(url.pathname)
  if (pub && files.has(pub[1])) {
    const f = files.get(pub[1])
    return send(res, 200, f.data, { 'Content-Type': f.type })
  }

  if (url.pathname === '/__state') return send(res, 200, { ...db, files: [...files.keys()] })
  send(res, 404, { message: 'não encontrado' })
})

server.listen(PORT, () => console.log(`Supabase de teste em http://localhost:${PORT}`))
