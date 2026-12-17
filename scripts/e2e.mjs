#!/usr/bin/env node
/**
 * Teste de ponta a ponta do painel (login + 2FA, perfis, banners, vagas, limites).
 * Precisa do site rodando e do Supabase de teste:
 *   node scripts/mock-supabase.mjs &   npm run build && npm start -- -p 3100 &
 *   BASE=http://localhost:3100 node scripts/e2e.mjs
 */
import crypto from 'node:crypto'
import fs from 'node:fs'

const BASE = process.env.BASE || 'http://localhost:3100'
const ADMIN = { usuario: process.env.ADMIN_USER || 'admin', senha: process.env.ADMIN_PASSWORD || 'SenhaForte123!' }
const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
let passed = 0, failed = 0

const check = (name, cond, extra = '') => {
  if (cond) { passed++; console.log(`  ok   ${name}`) } else { failed++; console.log(`  FAIL ${name} ${extra}`) }
}

function totp(secret, offset = 0) {
  let bits = ''
  for (const c of secret) bits += B32.indexOf(c).toString(2).padStart(5, '0')
  const key = Buffer.from(Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8), 2)))
  const b = Buffer.alloc(8)
  b.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000) + offset))
  const h = crypto.createHmac('sha1', key).update(b).digest()
  const o = h[19] & 15
  return String((((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, '0')
}

class Client {
  cookie = ''
  csrf = ''
  async call(path, method = 'GET', body, extra = {}) {
    const headers = { 'Content-Type': 'application/json', ...(this.cookie ? { cookie: this.cookie } : {}), ...(this.csrf && !extra.noCsrf ? { 'x-csrf-token': this.csrf } : {}), ...(extra.headers || {}) }
    const res = await fetch(BASE + path, { method, headers, body: body === undefined ? undefined : extra.raw ? body : JSON.stringify(body), redirect: 'manual' })
    const sc = res.headers.get('set-cookie')
    if (sc) this.cookie = sc.split(';')[0]
    let json = {}
    try { json = await res.json() } catch {}
    return { status: res.status, json }
  }
  async login(usuario, senha, secret) {
    const r1 = await this.call('/api/auth/login', 'POST', { usuario, senha })
    if (r1.status !== 200) return { r1 }
    let sec = secret
    if (r1.json.etapa === 'configurar') sec = r1.json.secret
    const r2 = await this.call('/api/auth/verify', 'POST', { ticket: r1.json.ticket, codigo: totp(sec, r1.json.etapa === 'configurar' ? 0 : 0) })
    if (r2.status === 200) {
      const d = await this.call('/api/admin/data')
      this.csrf = d.json.csrf
    }
    return { r1, r2, secret: sec }
  }
}

console.log('1) Primeiro acesso do administrador (ADMIN_USER/ADMIN_PASSWORD) + 2FA')
const a = new Client()
const bad = await a.call('/api/auth/login', 'POST', { usuario: ADMIN.usuario, senha: 'errada-errada' })
check('senha errada é recusada (401)', bad.status === 401)
const la = await a.login(ADMIN.usuario, ADMIN.senha)
check('etapa de configuração do 2FA no primeiro acesso', la.r1.json.etapa === 'configurar' && la.r1.json.uri?.startsWith('otpauth://totp/'))
check('código TOTP válido cria a sessão', la.r2?.status === 200)
const secretAdmin = la.secret

console.log('2) Acesso protegido')
const anon = new Client()
check('sem login: /api/admin/data = 401', (await anon.call('/api/admin/data')).status === 401)
const noCsrf = await a.call('/api/admin/data', 'PUT', { vagas: [] }, { noCsrf: true })
check('PUT sem token CSRF = 403', noCsrf.status === 403)
const replay = new Client()
const r1 = await replay.call('/api/auth/login', 'POST', { usuario: ADMIN.usuario, senha: ADMIN.senha })
check('segundo login pede código (2FA ativo)', r1.json.etapa === 'codigo')
const reused = await replay.call('/api/auth/verify', 'POST', { ticket: r1.json.ticket, codigo: totp(secretAdmin) })
check('código já usado não vale de novo (anti-replay)', reused.status === 401, JSON.stringify(reused.json))
const next = await replay.call('/api/auth/verify', 'POST', { ticket: r1.json.ticket, codigo: totp(secretAdmin, 1) })
check('código da janela seguinte vale', next.status === 200, JSON.stringify(next.json))

console.log('3) Banners (desktop + celular), vagas e configurações')
const img = fs.readFileSync(new URL('../public/assets/p2.jpg', import.meta.url))
const up1 = await a.call('/api/admin/upload', 'POST', img, { raw: true, headers: { 'Content-Type': 'image/jpeg' } })
const up2 = await a.call('/api/admin/upload', 'POST', img, { raw: true, headers: { 'Content-Type': 'image/jpeg' } })
check('upload de imagem devolve URL pública', up1.status === 200 && /\/storage\/v1\/object\/public\/banners\/.+\.jpg$/.test(up1.json.url), JSON.stringify(up1.json))
const fake = await a.call('/api/admin/upload', 'POST', Buffer.from('não sou imagem'), { raw: true, headers: { 'Content-Type': 'image/jpeg' } })
check('arquivo que não é imagem é recusado', fake.status === 400)
const cur = (await a.call('/api/admin/data')).json
const put = await a.call('/api/admin/data', 'PUT', {
  config: { ...cur.config, prazoInscricao: '15/12/2026', telefone: '(62) 3000-0000' },
  banners: [
    { id: 11, desktop: up1.json.url, mobile: up2.json.url, alt: 'Banner com imagem de celular', link: '/vagas-jovem-aprendiz', ativo: true },
    { id: 12, desktop: up1.json.url, mobile: '', alt: 'Banner só desktop', link: '', ativo: true },
    { id: 13, desktop: up1.json.url, mobile: '', alt: 'Banner inativo', link: '', ativo: false },
  ],
  vagas: [{ id: 21, empresa: 'Empresa Teste', titulo: 'Jovem Aprendiz Teste', area: 'Admin', local: 'Goiânia, GO', carga: '4h/dia', link: 'https://exemplo.com/vaga', ativa: true }],
})
check('salvar painel = 200', put.status === 200, JSON.stringify(put.json))
const bad2 = await a.call('/api/admin/data', 'PUT', { config: cur.config, banners: [{ id: 1, desktop: 'javascript:alert(1)' }], vagas: [] })
check('URL de imagem perigosa é recusada', bad2.status === 400)
const bad3 = await a.call('/api/admin/data', 'PUT', { config: cur.config, banners: [], vagas: [{ id: 1, titulo: 'x', link: 'javascript:alert(1)' }] })
check('link de vaga perigoso é recusado', bad3.status === 400)

console.log('4) Site público reflete o painel')
const html = await (await fetch(BASE + '/inicio')).text()
check('banner com imagem de celular renderizado (<source media>)', html.includes('<source media="(max-width:700px)"'))
check('banner inativo não aparece', !html.includes('Banner inativo'))
check('vaga aparece na home', html.includes('Jovem Aprendiz Teste'))
check('prazo e telefone atualizados', html.includes('15/12/2026') && html.includes('(62) 3000-0000'))
check('canonical da home', html.includes('<link rel="canonical" href="https://www.campgo.org.br/inicio"'))
const vagasHtml = await (await fetch(BASE + '/vagas-jovem-aprendiz')).text()
check('vaga renderizada no HTML (SEO)', vagasHtml.includes('Empresa Teste') && vagasHtml.includes('"@type":"ItemList"'))

console.log('5) Perfil "vagas" (somente vagas) + vários administradores')
const mk = await a.call('/api/admin/users', 'POST', { usuario: 'maria@camp.org.br', senha: 'outra-senha-forte', role: 'vagas' })
check('admin cria usuário com perfil vagas', mk.status === 200)
const weak = await a.call('/api/admin/users', 'POST', { usuario: 'fraca', senha: '123', role: 'vagas' })
check('senha curta é recusada', weak.status === 400)
const m = new Client()
const lm = await m.login('maria@camp.org.br', 'outra-senha-forte')
check('usuário "vagas" faz o próprio 2FA e entra', lm.r2?.status === 200)
const md = (await m.call('/api/admin/data')).json
check('perfil vagas não recebe config nem banners', md.role === 'vagas' && md.config === undefined && md.banners === undefined)
const mput = await m.call('/api/admin/data', 'PUT', {
  vagas: [{ id: 21, empresa: 'Editada por Maria', titulo: 'Jovem Aprendiz Teste', area: 'Admin', local: 'Goiânia, GO', carga: '4h/dia', link: '', ativa: true }],
  config: { ...cur.config, telefone: '(00) 0000-0000' },
  banners: [],
})
check('perfil vagas salva vagas', mput.status === 200)
const after = (await a.call('/api/admin/data')).json
check('...mas config e banners NÃO mudam (mesmo enviando por fora)', after.config.telefone === '(62) 3000-0000' && after.banners.length === 3)
check('vaga foi alterada pela Maria', after.vagas[0].empresa === 'Editada por Maria')
check('perfil vagas não gerencia usuários (403)', (await m.call('/api/admin/users')).status === 403)
check('perfil vagas envia imagens (logo e capa das vagas)', (await m.call('/api/admin/upload', 'POST', img, { raw: true, headers: { 'Content-Type': 'image/jpeg' } })).status === 200)

console.log('5b) Blog')
check('perfil vagas não acessa o blog (403)', (await m.call('/api/admin/posts')).status === 403)
check('sem login não acessa o blog (401)', (await new Client().call('/api/admin/posts')).status === 401)
const pid = 777001
const draft = { id: pid, titulo: 'Como ser Jovem Aprendiz em Goiânia: Guia Completo', slug: '', resumo: 'Passo a passo.', conteudo: '## Primeiro passo\n\nLeia **isto** e veja [a página](/jovem-aprendiz).\n\n<script>alert(1)</script>\n\n- item um\n- item dois\n\n[mau](javascript:alert(1))', capa: '', categoria: 'Primeiro emprego', autor: 'Equipe CAMP', publicado: false, publicado_em: null }
const sv = await a.call('/api/admin/posts', 'PUT', { post: draft })
check('admin salva rascunho', sv.status === 200 && sv.json.post?.slug === 'como-ser-jovem-aprendiz-em-goiania-guia-completo', JSON.stringify(sv.json).slice(0, 120))
const slug = sv.json.post?.slug
const pub = async (path) => { const r = await fetch(BASE + path, { redirect: 'manual' }); return { status: r.status, text: await r.text(), loc: r.headers.get('location') } }
check('rascunho não aparece no site (404)', (await pub(`/blog/${slug}`)).status === 404)
check('rascunho não está no sitemap', !(await pub('/sitemap.xml')).text.includes(slug))
check('slug duplicado é recusado (400)', (await a.call('/api/admin/posts', 'PUT', { post: { ...draft, id: pid + 1 } })).status === 400)
const pb = await a.call('/api/admin/posts', 'PUT', { post: { ...draft, slug, publicado: true } })
check('admin publica', pb.status === 200 && pb.json.post.publicado === true && !!pb.json.post.publicado_em)
const page = await pub(`/blog/${slug}`)
check('post publicado abre (200) com título e h1', page.status === 200 && page.text.includes('<h1>Como ser Jovem Aprendiz'))
check('markdown renderizado (h2, strong, lista, link interno)', page.text.includes('<h2>Primeiro passo</h2>') && page.text.includes('<strong>isto</strong>') && page.text.includes('<li>item um</li>') && page.text.includes('href="/jovem-aprendiz"'))
check('XSS: <script> do conteúdo é escapado', !page.text.includes('<script>alert(1)</script>') && page.text.includes('&lt;script&gt;'))
check('XSS: link javascript: não vira href', !/href="javascript:/i.test(page.text))
check('JSON-LD BlogPosting + canonical', page.text.includes('"BlogPosting"') && page.text.includes(`rel="canonical"`) )
check('aparece em /blog', (await pub('/blog')).text.includes(slug))
check('aparece no sitemap', (await pub('/sitemap.xml')).text.includes(`/blog/${slug}`))
check('aparece na home (últimas do blog)', (await pub('/inicio')).text.includes(slug))
const old = await pub('/post/Como-ser-Jovem-Aprendiz-em-Goi%C3%A2nia-Guia-Completo')
check('URL antiga /post/... redireciona para /blog/...', [301, 308].includes(old.status) && (old.loc || '').endsWith(`/blog/${slug}`), `${old.status} ${old.loc}`)
const fut = await a.call('/api/admin/posts', 'PUT', { post: { ...draft, id: pid + 2, titulo: 'Agendado futuro', slug: 'agendado-futuro', publicado: true, publicado_em: new Date(Date.now() + 864e5).toISOString() } })
check('post agendado salva', fut.status === 200)
check('post agendado ainda não aparece', (await pub('/blog/agendado-futuro')).status === 404)
check('lista admin traz os posts', (await a.call('/api/admin/posts')).json.posts.length >= 2)
check('excluir post', (await a.call(`/api/admin/posts?id=${pid + 2}`, 'DELETE')).status === 200)
check('excluir post publicado derruba a página (404)', (await a.call(`/api/admin/posts?id=${pid}`, 'DELETE')).status === 200 && (await pub(`/blog/${slug}`)).status === 404)

const promote = await a.call('/api/admin/users', 'GET')
const maria = promote.json.usuarios.find((u) => u.usuario === 'maria@camp.org.br')
const adminU = promote.json.usuarios.find((u) => u.usuario === ADMIN.usuario)
check('lista de usuários mostra 2FA ativo', maria.tfa === true && adminU.tfa === true)
check('não pode rebaixar o único administrador', (await a.call('/api/admin/users', 'PUT', { id: adminU.id, role: 'vagas' })).status === 400)
check('não pode excluir a si mesmo', (await a.call(`/api/admin/users?id=${adminU.id}`, 'DELETE')).status === 400)
await a.call('/api/admin/users', 'PUT', { id: maria.id, role: 'admin' })
const m2 = (await m.call('/api/admin/data')).json
check('promoção a admin vale na hora (sem novo login)', m2.role === 'admin' && !!m2.config)
check('com 2 admins, o rebaixamento é permitido', (await a.call('/api/admin/users', 'PUT', { id: maria.id, role: 'vagas' })).status === 200)
const reset = await a.call('/api/admin/users', 'PUT', { id: maria.id, reset2fa: true })
check('redefinir 2FA zera o cadastro', reset.json.usuarios.find((u) => u.id === maria.id).tfa === false)
check('excluir usuário', (await a.call(`/api/admin/users?id=${maria.id}`, 'DELETE')).status === 200)
check('sessão do usuário excluído deixa de valer', (await m.call('/api/admin/data')).status === 401)

console.log('5c) Páginas de apoio, formulário de empresas, contatos, estatísticas, conteúdo e perfil blog')
for (const slug of ['documentos-jovem-aprendiz', 'salario-e-direitos-jovem-aprendiz', 'cota-jovem-aprendiz', 'beneficios-contratar-jovem-aprendiz']) {
  const r = await pub('/' + slug)
  check(`/${slug} abre com h1, FAQ e canonical`, r.status === 200 && r.text.includes('<h1') && r.text.includes('"@type":"FAQPage"') && r.text.includes(`/${slug}"`), String(r.status))
}
check('calculadora da cota está na página', (await pub('/cota-jovem-aprendiz')).text.includes('Calculadora da cota'))
check('tema inexistente = 404', (await pub('/tema-que-nao-existe')).status === 404)
for (const path of ['/doe', '/transparencia', '/privacidade', '/blog']) check(`${path} = 200`, (await pub(path)).status === 200)
const sm = (await pub('/sitemap.xml')).text
check('sitemap lista as novas páginas', ['cota-jovem-aprendiz', 'documentos-jovem-aprendiz', '/doe', '/transparencia'].every((x) => sm.includes(x)))

const lead = { empresa: 'Empresa Exemplo Ltda', nome: 'João', email: 'joao@exemplo.com', telefone: '(62) 99999-0000', funcionarios: 120, aprendizes: 6, mensagem: 'Quero contratar', aceite: true, t: 6000, origem: 'teste' }
const pubPost = (path, body) => fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, json: await r.json().catch(() => ({})) }))
check('formulário: sem aceite é recusado (400)', (await pubPost('/api/contato', { ...lead, aceite: false })).status === 400)
check('formulário: telefone inválido é recusado (400)', (await pubPost('/api/contato', { ...lead, telefone: '123' })).status === 400)
check('formulário: e-mail inválido é recusado (400)', (await pubPost('/api/contato', { ...lead, email: 'xx' })).status === 400)
await pubPost('/api/contato', { ...lead, site: 'http://spam.com', empresa: 'ROBO-ISCA' })
await pubPost('/api/contato', { ...lead, t: 100, empresa: 'ROBO-RAPIDO' })
check('sem login não lê os contatos (401)', (await new Client().call('/api/admin/leads')).status === 401)
const l1 = await pubPost('/api/contato', lead)
const l2 = await pubPost('/api/contato', { ...lead, empresa: '=HYPERLINK("http://x")', nome: 'Maria' })
check('formulário válido grava (200)', l1.status === 200 && l2.status === 200)
const leads = (await a.call('/api/admin/leads')).json.leads
check('admin vê os contatos reais e não os de robôs', leads.length === 2 && !leads.some((x) => x.empresa.startsWith('ROBO')), String(leads?.length))
const csv = await fetch(BASE + '/api/admin/leads?format=csv', { headers: { cookie: a.cookie } })
const csvBuf = Buffer.from(await csv.arrayBuffer())
const csvText = csvBuf.toString('utf8')
check('CSV: cabeçalho, BOM e proteção contra fórmula', csv.status === 200 && csvBuf[0] === 0xef && csvBuf[1] === 0xbb && csvText.includes('"Data"') && csvText.includes("\"'=HYPERLINK"))
check('marcar como lido', (await a.call('/api/admin/leads', 'PUT', { id: leads[0].id, lido: true })).status === 200 && (await a.call('/api/admin/leads')).json.leads.find((x) => x.id === leads[0].id).lido === true)
check('excluir contato', (await a.call(`/api/admin/leads?id=${leads[1].id}`, 'DELETE')).status === 200 && (await a.call('/api/admin/leads')).json.leads.length === 1)
for (let i = 0; i < 3; i++) await pubPost('/api/contato', lead)
check('limite de envios por IP (429)', (await pubPost('/api/contato', lead)).status === 429)

check('métrica de visita aceita (204)', (await fetch(BASE + '/api/m', { method: 'POST', body: JSON.stringify({ p: '/inicio' }) })).status === 204)
await fetch(BASE + '/api/m', { method: 'POST', body: JSON.stringify({ c: 'whatsapp' }) })
await fetch(BASE + '/api/m', { method: 'POST', body: JSON.stringify({ p: '/rota-aleatoria-' + Date.now() }) })
const st = (await a.call('/api/admin/stats')).json
check('estatísticas: visitas e cliques somados', st.visitas >= 2 && st.cliques.whatsapp >= 1 && st.top.some(([p]) => p === 'outras'), JSON.stringify(st).slice(0, 160))
check('estatísticas só para admin', (await new Client().call('/api/admin/stats')).status === 401)

const cur2 = (await a.call('/api/admin/data')).json
const conteudo = { canalWhatsapp: 'https://chat.whatsapp.com/abc123', googlePerfil: 'https://g.page/camp-goiania', numeros: [{ id: 1, valor: '+9 mil', rotulo: 'jovens atendidos TESTE' }], depoimentos: [{ id: 2, nome: 'Ana Teste', papel: 'Ex-aprendiz', texto: 'Foi o meu primeiro emprego TESTE', foto: '' }], parceiros: [{ id: 3, nome: 'Empresa Parceira X', logo: up1.json.url, link: 'https://exemplo.com' }], galeria: [{ id: 4, img: up1.json.url, alt: 'Foto do curso TESTE' }], documentos: [{ id: 5, titulo: 'Relatório 2025 TESTE', ano: '2025', link: 'https://exemplo.com/rel.pdf' }] }
const pc = await a.call('/api/admin/data', 'PUT', { config: { ...cur2.config, ...conteudo }, banners: cur2.banners, vagas: cur2.vagas })
check('conteúdo (depoimentos, parceiros, galeria...) salva', pc.status === 200 && pc.json.config.depoimentos.length === 1, JSON.stringify(pc.json).slice(0, 120))
check('conteúdo com URL perigosa é recusado', (await a.call('/api/admin/data', 'PUT', { config: { ...cur2.config, depoimentos: [{ id: 9, nome: 'x', texto: 'y', foto: 'javascript:alert(1)' }] }, banners: cur2.banners, vagas: cur2.vagas })).status === 400)
const home2 = (await pub('/inicio')).text
check('home mostra números, depoimento e parceiro', home2.includes('jovens atendidos TESTE') && home2.includes('primeiro emprego TESTE') && home2.includes('Empresa Parceira X'))
check('história mostra a galeria', (await pub('/historia')).text.includes('Foto do curso TESTE'))
check('transparência lista o documento', (await pub('/transparencia')).text.includes('Relatório 2025 TESTE'))
check('vagas mostra o canal de WhatsApp', (await pub('/vagas-jovem-aprendiz')).text.includes('chat.whatsapp.com/abc123'))
check('contato e dados estruturados trazem o perfil do Google', (await pub('/contato')).text.includes('g.page/camp-goiania'))
check('botão flutuante de WhatsApp em todas as páginas', home2.includes('class="wafloat'))

const mkb = await a.call('/api/admin/users', 'POST', { usuario: 'beto@camp.org.br', nome: 'Luiz Maximo', senha: 'senha-do-beto-forte', role: 'blog' })
check('admin cria usuário com perfil blog', mkb.status === 200)
const b = new Client()
const lb = await b.login('beto@camp.org.br', 'senha-do-beto-forte')
check('perfil blog entra com 2FA', lb.r2?.status === 200)
check('perfil blog lista posts', (await b.call('/api/admin/posts')).status === 200)
const pbl = await b.call('/api/admin/posts', 'PUT', { post: { id: 777001, slug: 'post-do-luiz', titulo: 'Post do Luiz', resumo: 'r', conteudo: 'Texto de teste.', capa: '', capa_alt: '', categoria: 'Teste', autor: 'Outra Pessoa', publicado: true, publicado_em: new Date(Date.now() - 1000).toISOString(), seo_titulo: '', seo_descricao: '' } })
check('perfil blog assina o post com o nome do usuário (não aceita outro autor)', pbl.status === 200 && pbl.json.post.autor === 'Luiz Maximo', JSON.stringify(pbl.json).slice(0, 200))
check('post do blog mostra a assinatura no site', (await pub('/blog/post-do-luiz')).text.includes('Luiz Maximo'))
const rv = await b.call('/api/admin/posts/revisar', 'POST', { texto: 'Isso  é um teste porisso erro.' })
check('revisão de texto responde (200) mesmo sem o serviço externo', rv.status === 200 && Array.isArray(rv.json.achados), JSON.stringify(rv.json).slice(0, 120))
check('revisão exige login', (await new Client().call('/api/admin/posts/revisar', 'POST', { texto: 'x' })).status === 401)
await b.call('/api/admin/posts?id=777001', 'DELETE')
check('perfil blog envia imagens', (await b.call('/api/admin/upload', 'POST', img, { raw: true, headers: { 'Content-Type': 'image/jpeg' } })).status === 200)
check('perfil blog NÃO salva vagas/config (403)', (await b.call('/api/admin/data', 'PUT', { vagas: [], config: cur2.config, banners: [] })).status === 403)
check('perfil blog NÃO vê contatos, estatísticas nem usuários (403)', [(await b.call('/api/admin/leads')).status, (await b.call('/api/admin/stats')).status, (await b.call('/api/admin/users')).status].every((x) => x === 403))
const bid = (await a.call('/api/admin/users')).json.usuarios.find((u) => u.usuario === 'beto@camp.org.br').id
check('excluir usuário blog', (await a.call(`/api/admin/users?id=${bid}`, 'DELETE')).status === 200)

console.log('5b) Capa de vaga, WhatsApp das vagas, llms.txt')
const capaR = await a.call('/api/admin/vagas/capa', 'POST', { titulo: 'Jovem Aprendiz Teste', empresa: 'Empresa X', area: 'Administrativo', local: 'Goiânia, GO', carga: '4h/dia' })
check('Gerar capa devolve URL de imagem', capaR.status === 200 && /^https?:\/\//.test(capaR.json?.url || ''), JSON.stringify(capaR.json))
check('Gerar capa sem título é recusado (400)', (await a.call('/api/admin/vagas/capa', 'POST', { titulo: '' })).status === 400)
const anonCapa = await fetch(BASE + '/api/admin/vagas/capa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"titulo":"x"}' })
check('Gerar capa exige login', anonCapa.status === 401 || anonCapa.status === 403, String(anonCapa.status))
const vg = (await pub('/vagas-jovem-aprendiz')).text
check('botões das vagas usam o WhatsApp das vagas (5562982177536)', vg.includes('wa.me/5562982177536?text=Ol%C3%A1!%20Quero%20me%20candidatar'))
check('home usa o WhatsApp principal (5562999382284)', home2.includes('5562999382284'))
check('llms.txt responde em texto', (await fetch(BASE + '/llms.txt')).headers.get('content-type')?.includes('text/plain'))
check('robots libera GPTBot e ClaudeBot', /GPTBot[\s\S]*ClaudeBot/.test(await (await fetch(BASE + '/robots.txt')).text()))
check('sitemap lista as vagas e o blog', (await (await fetch(BASE + '/sitemap.xml')).text()).includes('/vagas-jovem-aprendiz'))

console.log('6) Troca de senha e bloqueio por tentativas')
check('troca de senha exige a senha atual', (await a.call('/api/admin/password', 'POST', { atual: 'errada', nova: 'nova-senha-bem-forte' })).status === 400)
check('troca de senha funciona', (await a.call('/api/admin/password', 'POST', { atual: ADMIN.senha, nova: 'nova-senha-bem-forte' })).status === 200)
const brute = new Client()
let last = 0
for (let i = 0; i < 6; i++) last = (await brute.call('/api/auth/login', 'POST', { usuario: ADMIN.usuario, senha: 'chute' + i })).status
check('após 5 erros o login é bloqueado (429)', last === 429, String(last))

console.log(`\n${passed} ok, ${failed} falhas`)
process.exit(failed ? 1 : 0)
