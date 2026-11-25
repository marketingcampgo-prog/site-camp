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
