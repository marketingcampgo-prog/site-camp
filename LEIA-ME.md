# Site CAMP Goiânia — Vercel + Supabase

Site estático rápido (`public/`) + funções da Vercel (`api/`) + banco e imagens no Supabase.
Admin em `/admin`: login com **usuário + senha + 2FA (aplicativo autenticador)**, com dois perfis.

## Estrutura
| Pasta/arquivo | O que é |
|---|---|
| `public/` | páginas (`/inicio`, `/historia`, `/jovem-aprendiz`, `/contratar-jovem-aprendiz`, `/vagas-jovem-aprendiz`, `/scfv`, `/melhor-idade`, `/criar-curriculo`, `/contato`, `/admin`), `assets/`, `sitemap.xml`, `robots.txt` |
| `api/` | funções: login, 2FA, conteúdo, usuários, upload de banners |
| `lib/core.js` | regras do servidor (sessão, 2FA, validações, Supabase) |
| `supabase/schema.sql` | tabela, segurança (RLS) e bucket público `banners` |
| `tools/build.py` | gera as páginas (navbar, rodapé, SEO) — opcional, só se for editar textos pelo código |
| `vercel.json` | URLs sem `.html`, redirecionamentos, cabeçalhos de segurança/cache |

## Parte 1 — Supabase
1. **supabase.com** > New project (região **South America – São Paulo**).
2. **SQL Editor > New query**: cole `supabase/schema.sql` > **Run**. (Pode rodar de novo com segurança; cria a tabela e o bucket `banners`.)
3. Copie a **Project URL** e a **Secret key** (`sb_secret_...`) em *Project Settings > API Keys*. Nunca use a chave pública (publishable/anon) nem publique a secret.

## Parte 2 — GitHub e Vercel
1. Suba o conteúdo desta pasta num repositório **privado** (`public`, `api`, `lib`, `supabase`, `tools`, `vercel.json`, `package.json` na raiz).
2. **vercel.com > Add New > Project** > importe o repositório. *Framework Preset:* `Other`. Deixe build/output em branco.
3. **Environment Variables** (exemplos em `.env.example`):

| Nome | Valor |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SECRET_KEY` | Secret key |
| `SESSION_SECRET` | texto aleatório, 32+ caracteres. **Não troque depois** (ele também protege os segredos do 2FA) |
| `ADMIN_USER` | usuário do 1º administrador (opcional; padrão `admin`) |
| `ADMIN_PASSWORD` | senha do 1º administrador (usada só no primeiro acesso) |
4. **Deploy** (ou *Redeploy* se cadastrar variáveis depois).

## Parte 3 — Primeiro acesso (2FA)
1. Abra `https://SEU-SITE/admin` e entre com `ADMIN_USER` + `ADMIN_PASSWORD`.
2. Aparece um **QR Code**: no celular, abra Google Authenticator / Microsoft Authenticator / Authy > adicionar conta > leia o QR (ou digite a chave mostrada). Digite o código de 6 dígitos para ativar.
3. Pronto: o administrador fica salvo no banco. Nos próximos logins: usuário + senha + código.
4. Na aba **Minha conta** troque a senha. Depois disso a `ADMIN_PASSWORD` da Vercel deixa de ser usada.

## Perfis e usuários (aba "Usuários", só administrador)
- **Administrador:** altera tudo (banners, configurações, vagas, usuários).
- **Vagas:** altera somente as vagas (o servidor bloqueia qualquer outra alteração, mesmo por fora da tela).
- Crie o usuário com uma senha inicial; no primeiro acesso a pessoa cadastra o próprio 2FA.
- Perdeu o celular? Um administrador usa **Redefinir 2FA** na linha do usuário. Se for o único admin: no Supabase > Table Editor > `site_data` > linha `users`, edite o JSON e apague o campo `totp` daquele usuário.

## Banners do carrossel (aba "Banners")
- **Desktop 1800×600 px (3:1)** e **Celular 1000×1000 px (1:1)** (opcional; sem ela usa a do desktop). Envie JPG/PNG/WebP: o navegador otimiza antes de enviar.
- Preencha o **texto alternativo** (acessibilidade e SEO) e, se quiser, o link ao clicar.
- O banner tem a mesma largura do logotipo (alinhado à esquerda e direita da barra).

## SEO (foco: jovem aprendiz e contratar jovem aprendiz)
Já incluído: URLs limpas e descritivas, `title`/`description` por página, canonical, Open Graph, dados estruturados (Organização/NGO, Breadcrumb, FAQ), navbar/rodapé no HTML (rastreável), um `h1` por página, `sitemap.xml`, `robots.txt`, `noindex` no admin, imagens com `alt` e dimensões.
Depois de publicar:
1. Defina `www.campgo.org.br` como domínio principal na Vercel (e redirecione o domínio sem www).
2. **Google Search Console:** adicione o domínio, envie `https://www.campgo.org.br/sitemap.xml` e peça indexação de `/inicio`, `/jovem-aprendiz`, `/contratar-jovem-aprendiz`, `/vagas-jovem-aprendiz`.
3. Crie/reivindique o **Perfil da Empresa no Google** (CAMP Goiânia) com o mesmo endereço e telefone do site.
4. Mantenha vagas atualizadas e publique conteúdo novo sobre jovem aprendiz.

## Domínio
Vercel > Settings > Domains > adicione `www.campgo.org.br` e `campgo.org.br` e crie os registros DNS indicados. **Não apague registros MX/TXT (e-mail).** Ao apontar o DNS, o site do Wix sai do ar.

## Problemas comuns
- *Banco de dados não configurado* → faltam `SUPABASE_URL`/`SUPABASE_SECRET_KEY` ou falta *Redeploy*.
- *Erro ao acessar o banco (401/404)* → chave errada (use a **secret**) ou o `schema.sql` não foi executado.
- *Falha ao enviar a imagem* → rode o `schema.sql` (cria o bucket `banners`).
- *Configure SESSION_SECRET* → cadastre a variável (mín. 16 caracteres) e faça Redeploy.
- *Muitas tentativas* → login limitado a 5 tentativas por IP (bloqueio de 15 min).

## Plano da Vercel
O plano gratuito (Hobby) é para uso pessoal/não comercial; confira os *Fair Use Guidelines* para o caso do CAMP (se alguém é pago para fazer ou manter o site, tende a exigir o plano Pro).
