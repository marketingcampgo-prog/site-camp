# Site CAMP Goiânia (Next.js + Supabase + Vercel)

Site em **Next.js (App Router, TypeScript)**. Vagas, banners e contatos vêm do **Supabase** e são
renderizados **no servidor** (o Google enxerga tudo no HTML) com atualização em até 60 s, ou na hora quando
alguém salva no painel `/admin`.

## O que mudou em relação à versão anterior
- URLs limpas (`/inicio`, `/jovem-aprendiz`...). Links antigos com `.html` redirecionam (308).
- `/` redireciona para `/inicio` (a mesma URL do site atual, preservando o que o Google já conhece).
- Navbar nova (barra de contato, menu de Programas acessível, progresso de leitura, menu lateral no celular),
  rodapé completo, animações leves (respeitam "reduzir movimento") e seção **Programas** maior.
- **Carrossel de banners** acima dos ícones, com a mesma largura do logotipo: imagem **desktop (1800×600)**
  e imagem **celular (1000×1000)** opcional, cadastradas em `/admin`.
- **Admin com 2FA** (aplicativo autenticador) e vários usuários: **Administrador** altera tudo, **Vagas** altera
  somente as vagas (o servidor bloqueia o resto, mesmo por fora da tela).
- Fontes locais (sem Google Fonts), imagens otimizadas (AVIF/WebP), CSP e cabeçalhos de segurança.
- "53 anos" agora é calculado automaticamente a partir de 1973.

## Estrutura
| Pasta | O que é |
|---|---|
| `app/(site)/` | páginas públicas (cada uma com seu `title`, `description`, canonical e dados estruturados) |
| `app/(admin)/admin/` | painel (login+2FA, banners, configurações, vagas, usuários) |
| `app/api/` | `auth/login`, `auth/verify`, `auth/logout`, `admin/data`, `admin/users`, `admin/password`, `admin/upload` |
| `components/` | Navbar, Footer, BannerCarousel, blocos reutilizáveis |
| `lib/` | `site.ts` (endereço, CNPJ, links), `seo.ts`, `db.ts`, `auth.ts`, `supabase.ts`, `validate.ts`, `content.ts` |
| `supabase/schema.sql` | tabelas, segurança (RLS), bucket `banners` e migração da versão anterior |
| `scripts/` | `mock-supabase.mjs` (banco de teste local) e `e2e.mjs` (39 testes do painel) |

## Parte 1: Supabase
1. **supabase.com > New project** (região **South America, São Paulo**). Se já tem o projeto da versão anterior, use o mesmo.
2. **SQL Editor > New query**: cole `supabase/schema.sql` > **Run**. Pode rodar de novo com segurança. Se existir a tabela antiga
   `site_data`, vagas, banners, configurações e **usuários (com o 2FA já cadastrado)** são copiados sozinhos.
   Para os 2FA antigos continuarem valendo, mantenha o mesmo `SESSION_SECRET`.
3. Copie a **Project URL** e a **Secret key** (`sb_secret_...`) em *Project Settings > API Keys*. Nunca use a chave pública nem publique a secret.

## Parte 2: GitHub e Vercel
1. Suba esta pasta para um repositório **privado** no GitHub (a raiz do repositório é a pasta com `package.json`).
2. **vercel.com > Add New > Project** > importe o repositório. *Framework Preset:* **Next.js** (detectado sozinho).
3. **Environment Variables** (modelo em `.env.example`):

| Nome | Valor |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SECRET_KEY` | Secret key |
| `SESSION_SECRET` | texto aleatório, 32+ caracteres. **Não troque depois** (protege os segredos do 2FA) |
| `ADMIN_USER` / `ADMIN_PASSWORD` | primeiro administrador (usado só enquanto não existir nenhum usuário) |
| `NEXT_PUBLIC_SITE_URL` | endereço público do site. Em testes, use o endereço da Vercel (`https://seu-projeto.vercel.app`); ao migrar, `https://www.campgo.org.br` |
| `SITE_NOINDEX` | `1` enquanto o site estiver em teste (bloqueia o Google); remova ou use `0` ao publicar no domínio oficial |
4. **Deploy**. Depois, em *Settings > Domains*, adicione `www.campgo.org.br` (principal) e `campgo.org.br` (redireciona). **Não apague registros MX/TXT (e-mail).** Ao apontar o DNS, o Wix sai do ar.

## Parte 3: Primeiro acesso (2FA)
1. Abra `https://SEU-SITE/admin` e entre com `ADMIN_USER` + `ADMIN_PASSWORD`.
2. Leia o **QR Code** no Google Authenticator / Microsoft Authenticator / Authy e digite o código de 6 dígitos.
3. Na aba **Minha conta**, troque a senha (mínimo 10 caracteres). A `ADMIN_PASSWORD` deixa de ser usada.
4. Aba **Usuários**: crie mais pessoas com perfil **Administrador** ou **Vagas**. No primeiro acesso cada uma cadastra o próprio 2FA.
   Perdeu o celular? Um administrador usa **Redefinir 2FA**.

## Banners
- **Desktop 1800×600 px (3:1)** e **Celular 1000×1000 px (1:1)**, opcional. O navegador otimiza antes de enviar.
- Sem imagem de celular em nenhum banner: o celular mostra a imagem do desktop inteira, sem cortar.
- Preencha o **texto alternativo** (acessibilidade e SEO) e, se quiser, o link ao clicar. Sem banners ativos o carrossel não aparece.

## SEO (foco: ser jovem aprendiz e contratar jovem aprendiz)
Incluído: um `h1` por página, `title`/`description` com as palavras-chave, canonical, Open Graph/Twitter, JSON-LD (Organização/NGO,
WebSite, Breadcrumb, FAQ, lista de vagas), `sitemap.xml` e `robots.txt` automáticos, `noindex` no admin, links internos entre as páginas-chave.
Depois de publicar: **Google Search Console** (adicione o domínio, envie `/sitemap.xml` e peça indexação de `/inicio`, `/jovem-aprendiz`,
`/contratar-jovem-aprendiz`, `/vagas-jovem-aprendiz`) e o **Perfil da Empresa no Google** com o mesmo endereço e telefone do site.

## Rodar no seu computador
```bash
npm install
cp .env.example .env.local      # preencha (ou use o banco de teste abaixo)
npm run dev                     # http://localhost:3000

# Sem Supabase: banco de teste local
node scripts/mock-supabase.mjs &
SUPABASE_URL=http://localhost:54321 SUPABASE_SECRET_KEY=mock SESSION_SECRET=um-texto-bem-longo-de-teste ADMIN_PASSWORD=SenhaForte123! npm run build
SUPABASE_URL=http://localhost:54321 SUPABASE_SECRET_KEY=mock SESSION_SECRET=um-texto-bem-longo-de-teste ADMIN_PASSWORD=SenhaForte123! npm start -- -p 3100 &
node scripts/e2e.mjs            # testes do painel
```

## Problemas comuns
- *Banco de dados não configurado* → faltam `SUPABASE_URL`/`SUPABASE_SECRET_KEY` (o site continua no ar com os textos padrão). Cadastre e faça *Redeploy*.
- *Erro ao acessar o banco (401/404)* → chave errada (use a **secret**) ou o `schema.sql` não foi executado.
- *Falha ao enviar a imagem* → rode o `schema.sql` (cria o bucket `banners`).
- *Configure SESSION_SECRET* → cadastre a variável (mín. 16 caracteres) e faça Redeploy.
- *Muitas tentativas* → login limitado a 5 erros por IP (bloqueio de 15 min).

## Plano da Vercel
O plano gratuito (Hobby) é para uso pessoal/não comercial; confira os *Fair Use Guidelines*. Se alguém é pago para manter o site, tende a exigir o plano Pro.

## Banners e posts já cadastrados

O site já vem com **3 banners e 3 posts curtos** (imagens em `public/assets/exemplo/`):

- Ao rodar o `supabase/schema.sql` (seção 7), eles são gravados no banco, só se as tabelas estiverem vazias. Aparecem no painel e você edita ou exclui normalmente.
- Se o Supabase ainda não estiver configurado (ou estiver fora do ar), o site mostra os mesmos exemplos automaticamente, para nunca ficar vazio.
- Depois de apagar os exemplos, remova a seção 7 do `schema.sql` antes de rodá-lo de novo, senão eles voltam.

## Blog

No painel (`/admin`), aba **Blog** (somente perfil Administrador): crie posts com título, capa, categoria, autor, resumo, conteúdo (negrito, listas, links, imagens) e SEO. Rascunhos não aparecem no site; data futura = post agendado.

- Endereços: `/blog` e `/blog/seu-post`. URLs antigas do Wix (`/post/...`) redirecionam automaticamente.
- Posts entram sozinhos no `sitemap.xml`, na home ("Últimas do blog") e têm dados estruturados `BlogPosting`.
- **Se você já rodou o `supabase/schema.sql` antes, rode-o de novo** (é seguro repetir) para criar a tabela `posts`.
- Dica de SEO: ligue cada post a `/jovem-aprendiz` e `/contratar-jovem-aprendiz`.

---
Site desenvolvido por @thisisnoctra.

## Novidades (fase de crescimento e SEO)

**Variáveis de ambiente novas (opcionais)**
- `NEXT_PUBLIC_GA_ID`: ID do Google Analytics (carrega só após consentimento do visitante).
- `GOOGLE_SITE_VERIFICATION`: código de verificação do Google Search Console.

**Banco de dados:** rode novamente `supabase/schema.sql` (seções 8 e 9: vagas de teste, papel `blog`, tabelas `leads` e `stats`).

**Painel admin**
- Papel `blog`: vê apenas Blog e Minha conta.
- Aba **Conteúdo**: depoimentos, parceiros, números, galeria e documentos. Cada seção só aparece no site quando tiver conteúdo.
- Aba **Contatos**: pedidos enviados pelo formulário de empresas (marcar como lido, excluir, exportar CSV).
- Aba **Resumo**: métricas anônimas (sem cookies, respeita Do Not Track).
- Aba **Configurações → Links extras**: canal do WhatsApp e link do perfil no Google.

**Páginas novas:** documentos, salário e direitos, cota (com calculadora), benefícios de contratar, /doe, /transparencia e /privacidade.

**LGPD:** a página /privacidade é um modelo e precisa de revisão jurídica antes de ir ao ar.

**Não incluído:** cadastro do jovem e seus derivados (painel e exportação).

**Vagas (novo):** cada vaga pode ter salário/bolsa, logo da empresa e selo "Nova" (aba Vagas). Rode de novo o `supabase/schema.sql` (seção 10) para criar as colunas.

**Destaque em títulos:** em `Head`, palavras entre `[[ ]]` aparecem na cor de destaque (ex.: `Vagas de [[Jovem Aprendiz]]`).


## Atualizações recentes

- **WhatsApp**: `WhatsApp principal` (home, botão flutuante, contato) e `WhatsApp das vagas` (botões "Candidatar-se") são campos separados em Admin → Configurações. Se já salvou valores no painel, eles prevalecem sobre os padrões do código.
- **Inscrições do SCFV**: marque/desmarque "Inscrições abertas agora" e informe o prazo (dd/mm/aaaa). Passado o prazo, o site mostra "Inscrições encerradas" sozinho (botão do menu e bloco da home).
- **Gerar capa da vaga**: em Admin → Vagas, o botão "Gerar capa" executa `scripts/gerar_capa.py` (Python 3 + `pip install pillow`). Se o servidor não tiver Python/Pillow, o site usa automaticamente um gerador interno (`next/og`) com a mesma arte. Rode a seção 11 de `supabase/schema.sql` (coluna `capa`).
- **IA e buscadores**: `/llms.txt`, `robots.txt` com rastreadores de IA liberados, `sitemap.xml` e dados estruturados (Organization, FAQ, Article, JobPosting).
