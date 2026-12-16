-- CAMP Goiânia: rode este script no Supabase (SQL Editor > New query > Run).
-- Pode rodar de novo com segurança. Se você usava a versão anterior do site (tabela site_data),
-- o conteúdo e os usuários são copiados automaticamente na primeira execução.

-- 1) Tabelas ---------------------------------------------------------------
create table if not exists public.site_config (
  id          int primary key default 1 check (id = 1),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

create table if not exists public.vagas (
  id          bigint primary key,
  empresa     text    not null default '',
  titulo      text    not null default '',
  area        text    not null default '',
  local       text    not null default '',
  carga       text    not null default '',
  link        text    not null default '',
  ativa       boolean not null default true,
  ordem       int     not null default 0,
  updated_at  timestamptz not null default now()
);

create table if not exists public.banners (
  id          bigint primary key,
  desktop     text    not null,
  mobile      text    not null default '',
  alt         text    not null default '',
  link        text    not null default '',
  ativo       boolean not null default true,
  ordem       int     not null default 0,
  updated_at  timestamptz not null default now()
);

create table if not exists public.admin_users (
  id       text primary key,
  usuario  text not null unique,
  role     text not null check (role in ('admin', 'vagas')),
  pw       jsonb not null,
  totp     jsonb,
  criado   timestamptz not null default now()
);

create table if not exists public.login_attempts (
  key            text primary key,
  n              int not null default 0,
  bloqueado_ate  timestamptz
);

-- 2) Segurança -------------------------------------------------------------
-- RLS ligado e SEM políticas = ninguém acessa pela chave pública (anon/publishable).
-- Só o servidor do site, com a chave SECRETA, lê e grava.
alter table public.site_config    enable row level security;
alter table public.vagas          enable row level security;
alter table public.banners        enable row level security;
alter table public.admin_users    enable row level security;
alter table public.login_attempts enable row level security;

-- 3) Migração da versão anterior (tabela site_data), se existir ---------------
do $$
begin
  if to_regclass('public.site_data') is not null then
    insert into public.site_config (id, data)
      select 1, coalesce(value -> 'config', '{}'::jsonb) from public.site_data where key = 'site'
      on conflict (id) do nothing;

    insert into public.vagas (id, empresa, titulo, area, local, carga, link, ativa, ordem)
      select (v ->> 'id')::bigint, coalesce(v ->> 'empresa', ''), coalesce(v ->> 'titulo', ''),
             coalesce(v ->> 'area', ''), coalesce(v ->> 'local', ''), coalesce(v ->> 'carga', ''),
             coalesce(v ->> 'link', ''), coalesce((v ->> 'ativa')::boolean, true), (ord - 1)::int
      from public.site_data s,
           jsonb_array_elements(coalesce(s.value -> 'vagas', '[]'::jsonb)) with ordinality as t(v, ord)
      where s.key = 'site'
      on conflict (id) do nothing;

    insert into public.banners (id, desktop, mobile, alt, link, ativo, ordem)
      select (b ->> 'id')::bigint, coalesce(b ->> 'desktop', ''), coalesce(b ->> 'mobile', ''),
             coalesce(b ->> 'alt', ''), coalesce(b ->> 'link', ''), coalesce((b ->> 'ativo')::boolean, true), (ord - 1)::int
      from public.site_data s,
           jsonb_array_elements(coalesce(s.value -> 'banners', '[]'::jsonb)) with ordinality as t(b, ord)
      where s.key = 'site'
      on conflict (id) do nothing;

    insert into public.admin_users (id, usuario, role, pw, totp, criado)
      select u ->> 'id', u ->> 'usuario', u ->> 'role', u -> 'pw',
             nullif(u -> 'totp', 'null'::jsonb), coalesce((u ->> 'criado')::timestamptz, now())
      from public.site_data s,
           jsonb_array_elements(coalesce(s.value, '[]'::jsonb)) as t(u)
      where s.key = 'users' and jsonb_typeof(s.value) = 'array'
      on conflict (id) do nothing;
  end if;
end $$;

-- 4) Conteúdo inicial (só se ainda estiver vazio) --------------------------------
insert into public.site_config (id, data) values (1, $json${
  "prazoInscricao": "30/09/2026",
  "telefone": "(62) 3225-2331",
  "whatsappVendas": "556281970461",
  "whatsappGeral": "5562982177536",
  "instagram": "https://www.instagram.com/camp_go/",
  "facebook": "https://www.facebook.com/CampGoiania/?locale=pt_BR",
  "inscricaoUrl": ""
}$json$::jsonb)
on conflict (id) do nothing;

insert into public.vagas (id, empresa, titulo, area, local, carga, link, ativa, ordem)
select * from (values
  (1::bigint, 'Empresa parceira (exemplo)', 'Jovem Aprendiz Administrativo', 'Administrativo', 'Goiânia, GO', '4h/dia · Seg a Sex', '', false, 0),
  (2::bigint, 'Empresa parceira (exemplo)', 'Jovem Aprendiz Comercial',      'Comercial',      'Goiânia, GO', '4h/dia · Seg a Sex', '', false, 1),
  (3::bigint, 'Empresa parceira (exemplo)', 'Jovem Aprendiz Logística',      'Logística',      'Goiânia, GO', '6h/dia · Seg a Sex', '', false, 2)
) as seed(id, empresa, titulo, area, local, carga, link, ativa, ordem)
where not exists (select 1 from public.vagas);

-- 5) Bucket público para as imagens dos banners (só o servidor envia; qualquer pessoa pode ver)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('banners', 'banners', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- 6) BLOG ----------------------------------------------------------------------
-- Posts escritos no painel (/admin > Blog). Imagens usam o mesmo bucket público "banners".
create table if not exists public.posts (
  id             bigint primary key,
  slug           text    not null unique,
  titulo         text    not null,
  resumo         text    not null default '',
  conteudo       text    not null default '',
  capa           text    not null default '',
  capa_alt       text    not null default '',
  categoria      text    not null default '',
  autor          text    not null default '',
  publicado      boolean not null default false,
  publicado_em   timestamptz,
  seo_titulo     text    not null default '',
  seo_descricao  text    not null default '',
  leitura        int     not null default 1,
  criado         timestamptz not null default now(),
  atualizado     timestamptz not null default now()
);
create index if not exists posts_publicado_idx on public.posts (publicado, publicado_em desc);
alter table public.posts enable row level security;

-- =====================================================================
-- 7) DADOS DE EXEMPLO (3 banners + 3 posts do blog) para você ver o site completo.
--    Só entram se as tabelas estiverem vazias / o post ainda não existir.
--    Para apagar: painel > Banners / Blog > Excluir. (Depois de apagar, remova esta
--    seção 7 antes de rodar o schema de novo, senão os exemplos voltam.)
-- =====================================================================
insert into public.banners (id, desktop, mobile, alt, link, ativo, ordem)
select * from (values
  (2001::bigint, $t$/assets/exemplo/banner-1-desktop.jpg$t$, $t$/assets/exemplo/banner-1-celular.jpg$t$, $t$Seu primeiro emprego começa aqui: seja jovem aprendiz com o CAMP Goiânia$t$, $t$/jovem-aprendiz$t$, true, 0),
  (2002::bigint, $t$/assets/exemplo/banner-2-desktop.jpg$t$, $t$/assets/exemplo/banner-2-celular.jpg$t$, $t$Contrate jovem aprendiz sem burocracia com o CAMP Goiânia$t$, $t$/contratar-jovem-aprendiz$t$, true, 1),
  (2003::bigint, $t$/assets/exemplo/banner-3-desktop.jpg$t$, $t$/assets/exemplo/banner-3-celular.jpg$t$, $t$Curso gratuito para jovens de 15 a 17 anos: inscrições abertas$t$, $t$/scfv#inscricao$t$, true, 2)
) as v(id, desktop, mobile, alt, link, ativo, ordem)
where not exists (select 1 from public.banners);

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1001, $t$como-ser-jovem-aprendiz-em-goiania$t$, $t$Como ser jovem aprendiz em Goiânia$t$, $t$Veja quem pode participar e como se tornar jovem aprendiz em Goiânia com o apoio do CAMP.$t$, $t$O **programa Jovem Aprendiz** abre as portas do primeiro emprego: o jovem trabalha em uma empresa, com carteira assinada, e estuda em um curso de aprendizagem profissional.

## Quem pode participar

Jovens a partir de 14 anos, dentro da faixa de idade prevista em lei, que estejam estudando ou tenham concluído o ensino médio.

## Como começar

1. [Crie seu currículo grátis](/criar-curriculo);
2. Confira as [vagas de jovem aprendiz](/vagas-jovem-aprendiz);
3. Fale com a equipe do CAMP Goiânia.

Saiba mais em [como ser jovem aprendiz](/jovem-aprendiz).$t$, $t$/assets/exemplo/capa-1.jpg$t$, $t$Jovens estudando juntos em sala do CAMP Goiânia$t$, $t$Primeiro emprego$t$, $t$Equipe CAMP$t$, true, now() - interval '2 days', $t$Como ser jovem aprendiz em Goiânia$t$, $t$Entenda quem pode ser jovem aprendiz, quais documentos separar e como começar o primeiro emprego com carteira assinada em Goiânia.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1002, $t$como-contratar-jovem-aprendiz$t$, $t$Como contratar jovem aprendiz$t$, $t$Entenda o básico da contratação de jovem aprendiz e como o CAMP ajuda sua empresa.$t$, $t$Contratar jovem aprendiz é **cumprir a lei** e, ao mesmo tempo, **formar novos talentos** para a sua empresa.

## Como funciona

O contrato de aprendizagem tem prazo determinado, jornada compatível com a escola e formação em uma entidade qualificada, como o CAMP. Confirme as regras vigentes com sua assessoria contábil ou jurídica.

## Como o CAMP ajuda

O CAMP indica jovens preparados, cuida da parte pedagógica e acompanha o aprendiz durante o contrato.

Veja a página [contratar jovem aprendiz](/contratar-jovem-aprendiz) ou [fale com a equipe](/contato).$t$, $t$/assets/exemplo/capa-2.jpg$t$, $t$Jovens aprendizes conversando em grupo$t$, $t$Para empresas$t$, $t$Equipe CAMP$t$, true, now() - interval '6 days', $t$Como contratar jovem aprendiz: guia rápido$t$, $t$Veja o básico para contratar jovem aprendiz em Goiânia e como o CAMP apoia sua empresa na seleção e na formação.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1003, $t$dicas-para-o-primeiro-curriculo$t$, $t$Dicas para o primeiro currículo$t$, $t$Nunca trabalhou? Veja dicas simples para montar um currículo claro, mesmo sem experiência.$t$, $t$Quem está começando não precisa de experiência para ter um bom currículo. O segredo é ser **claro, organizado e sincero**.

- Coloque nome, telefone com WhatsApp, e-mail e cidade;
- Escreva em uma linha a vaga que procura;
- Informe escola, cursos e projetos de que já participou;
- Liste suas habilidades, como informática e trabalho em equipe;
- Revise tudo e mantenha em uma página.

[Crie seu currículo grátis](/criar-curriculo) em poucos minutos e veja as [vagas de jovem aprendiz](/vagas-jovem-aprendiz).$t$, $t$/assets/exemplo/capa-3.jpg$t$, $t$Participantes em atividade do CAMP Goiânia$t$, $t$Carreira$t$, $t$Equipe CAMP$t$, true, now() - interval '11 days', $t$Dicas para o primeiro currículo (jovem aprendiz)$t$, $t$Dicas simples para montar o primeiro currículo e se candidatar a vagas de jovem aprendiz, mesmo sem experiência.$t$, 1)
on conflict do nothing;


-- 8) VAGAS DE TESTE (6 vagas ativas, só para ver o site). Exclua no painel > Vagas.
insert into public.vagas (id, empresa, titulo, area, local, carga, link, ativa, ordem)
values
  (101::bigint, 'Empresa parceira (teste)', 'Jovem Aprendiz Administrativo', 'Administrativo', 'Goiânia, GO', '4h/dia · Seg a Sex', 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', true, 1),
  (102::bigint, 'Empresa parceira (teste)', 'Jovem Aprendiz Atendimento ao Cliente', 'Comercial', 'Goiânia, GO', '4h/dia · Seg a Sex', 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', true, 2),
  (103::bigint, 'Empresa parceira (teste)', 'Jovem Aprendiz Logística', 'Logística', 'Goiânia, GO', '6h/dia · Seg a Sex', 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', true, 3),
  (104::bigint, 'Empresa parceira (teste)', 'Jovem Aprendiz Suporte de TI', 'Tecnologia', 'Goiânia, GO', '4h/dia · Seg a Sex', 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', true, 4),
  (105::bigint, 'Empresa parceira (teste)', 'Jovem Aprendiz Financeiro', 'Financeiro', 'Goiânia, GO', '4h/dia · Seg a Sex', 'https://wa.me/556281970461?text=Ol%C3%A1!%20Quero%20me%20candidatar%20%C3%A0%20vaga%20de%20jovem%20aprendiz.', true, 5),
  (106::bigint, 'Empresa parceira (teste)', 'Jovem Aprendiz Marketing', 'Marketing', 'Goiânia, GO', '4h/dia · Seg a Sex', '', true, 6)
on conflict (id) do nothing;

-- =====================================================================
-- 9) NOVIDADES: perfil "blog", contatos de empresas (leads) e estatísticas simples
--    Seguro rodar de novo.
-- =====================================================================
alter table public.admin_users drop constraint if exists admin_users_role_check;
alter table public.admin_users add constraint admin_users_role_check check (role in ('admin', 'vagas', 'blog'));

-- Contatos enviados pelo formulário de EMPRESAS (nunca de jovens).
create table if not exists public.leads (
  id           bigint primary key,
  criado       timestamptz not null default now(),
  empresa      text not null default '',
  nome         text not null default '',
  email        text not null default '',
  telefone     text not null default '',
  funcionarios int,
  aprendizes   int,
  mensagem     text not null default '',
  origem       text not null default '',
  lido         boolean not null default false
);
create index if not exists leads_criado_idx on public.leads (criado desc);
alter table public.leads enable row level security;

-- Contadores agregados (sem dados pessoais): visitas por página e cliques.
create table if not exists public.stats (
  id     text primary key,          -- 'AAAA-MM-DD|chave'
  dia    date not null,
  chave  text not null,
  n      int  not null default 0
);
create index if not exists stats_dia_idx on public.stats (dia desc);
alter table public.stats enable row level security;


-- 10) Vagas: salário, logo e selo "Nova" (pode rodar de novo sem problema)
alter table public.vagas add column if not exists salario text    not null default '';
alter table public.vagas add column if not exists logo    text    not null default '';
alter table public.vagas add column if not exists nova    boolean not null default false;
update public.vagas set nova = true where id in (101, 102) and nova = false;

-- 11) Vagas: capa gerada (imagem) -- pode rodar de novo sem problema
alter table public.vagas add column if not exists capa text not null default '';

-- 12) Permissões da chave secreta (service_role). Projetos novos do Supabase não concedem acesso
-- automático às tabelas criadas por SQL; sem isto o site recebe "permission denied" (erro 403/42501).
-- Pode rodar de novo sem problema.
grant usage on schema public to service_role;
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
