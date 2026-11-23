# Site CAMP Goiânia — Vercel + Supabase

**Como funciona:** o site (pasta `public/`) é servido pela Vercel. O admin conversa com funções em `api/`,
que guardam prazo, redes sociais, contatos e vagas no **Supabase** (banco de dados).
O navegador nunca fala direto com o banco, então a chave secreta fica protegida na Vercel.

---
## Parte 1 — Supabase (banco de dados)
1. Entre em **supabase.com** > **New project**. Nome: `camp-site`. Região: **South America (São Paulo)**. Guarde a senha do banco.
2. Quando o projeto abrir: menu **SQL Editor** > **New query**. Cole todo o conteúdo de `supabase/schema.sql` e clique **Run**.
   (Cria a tabela `site_data`, liga a segurança RLS e insere o conteúdo inicial. As vagas de exemplo entram **desativadas**.)
3. Copie duas informações (menu **Project Settings > API Keys**, ou o botão **Connect**):
   - **Project URL** — algo como `https://abcdxyz.supabase.co`
   - **Secret key** — começa com `sb_secret_...` (em projetos antigos: a `service_role` na aba *Legacy API Keys*).
   > ⚠️ Use a chave **secret**, nunca a *publishable/anon*. Nunca coloque a secret no GitHub nem em páginas do site.

## Parte 2 — GitHub (código)
1. Em **github.com** crie um repositório **privado** (ex.: `camp-site`).
2. Descompacte o zip. Em **Add file > Upload files**, arraste **o conteúdo da pasta** (`public`, `api`, `lib`, `supabase`, `vercel.json`, `package.json`…).
   Esses itens devem ficar na **raiz** do repositório (não dentro de outra pasta).

## Parte 3 — Vercel (hospedagem)
1. Em **vercel.com** entre com o GitHub > **Add New… > Project** > importe o repositório `camp-site`.
2. **Framework Preset:** `Other`. Deixe *Build Command*, *Output Directory* e *Install Command* em branco (o `vercel.json` já define tudo).
3. Abra **Environment Variables** e cadastre as 4 (valores de exemplo em `.env.example`):

   | Nome | Valor |
   |---|---|
   | `SUPABASE_URL` | a Project URL do passo 1.3 |
   | `SUPABASE_SECRET_KEY` | a Secret key do passo 1.3 |
   | `ADMIN_PASSWORD` | a senha inicial do admin (forte) |
   | `SESSION_SECRET` | texto aleatório com 32+ caracteres (gere num gerenciador de senhas) |
4. Clique **Deploy**. Se você cadastrar as variáveis depois, vá em **Deployments > ⋯ > Redeploy** para valerem.

## Parte 4 — Testar
1. Abra `https://SEU-PROJETO.vercel.app/admin.html` e entre com a `ADMIN_PASSWORD`.
2. Mude o prazo do SCFV, cadastre uma vaga, clique **Salvar e publicar no site** e abra a home: a mudança aparece em segundos.
3. Na aba **Alterar senha** crie a senha definitiva (a partir daí, a `ADMIN_PASSWORD` deixa de valer).

## Parte 5 — Domínio campgo.org.br
1. Vercel > projeto > **Settings > Domains** > adicione `campgo.org.br` e `www.campgo.org.br`.
2. A Vercel mostra os registros DNS (A e CNAME). Crie-os no painel onde o domínio está registrado (ex.: Registro.br).
3. ⚠️ **Não apague** registros `MX`/`TXT` (e-mail). Ao apontar o DNS, o site atual do Wix sai do ar.

## Dia a dia
- **Prazo, redes, contatos e vagas:** pelo `/admin.html`. Entra no ar na hora (cache de até ~5 s).
- **Textos, fotos, layout:** edite o arquivo no GitHub (lápis > *Commit changes*); a Vercel republica sozinha.
- **Logo:** substitua `public/assets/logo.svg`.

## Problemas comuns
- *"Banco de dados não configurado"* → faltou variável na Vercel ou falta **Redeploy**.
- *"Erro ao acessar o banco (401/404)"* → chave errada (use a **secret**) ou o `schema.sql` não foi executado.
- *"Configure SESSION_SECRET"* → cadastre a variável (mín. 16 caracteres) e faça Redeploy.
- *Esqueci a senha* → no Supabase, **Table Editor > site_data**, apague a linha `auth`; vale de novo a `ADMIN_PASSWORD`.
- *Segurança* → login limitado a 5 tentativas por IP (bloqueio de 15 min), sessão de 8 h em cookie protegido.

## Sobre o plano da Vercel
O plano gratuito (Hobby) é restrito a uso pessoal/não comercial. Confira os *Fair Use Guidelines* da Vercel para o caso do CAMP
(se alguém é pago para fazer ou manter o site, o uso tende a ser considerado comercial e exige o plano Pro).
