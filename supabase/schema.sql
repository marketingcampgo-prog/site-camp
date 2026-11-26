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
values (1001, $t$como-ser-jovem-aprendiz-em-goiania$t$, $t$Como ser jovem aprendiz em Goiânia: guia completo$t$, $t$Entenda quem pode participar, quais documentos levar e como se tornar jovem aprendiz em Goiânia com o apoio do CAMP.$t$, $t$Conseguir o primeiro emprego pode parecer difícil, mas o **programa Jovem Aprendiz** existe justamente para abrir essa porta. Ele une trabalho em uma empresa e formação profissional, com carteira assinada e todos os direitos trabalhistas.

## O que é ser jovem aprendiz

É um contrato de trabalho especial, previsto em lei, para quem está começando. Durante o contrato, o jovem trabalha algumas horas por dia na empresa e frequenta um curso de aprendizagem profissional, aprendendo na teoria e na prática.

## Quem pode participar

- Ter entre 14 e 24 anos (a regra de idade é definida em lei);
- Estar estudando ou ter concluído o ensino médio;
- Ter vontade de aprender e de crescer profissionalmente.

## Documentos que costumam ser pedidos

- RG e CPF;
- Comprovante de residência;
- Comprovante de matrícula ou histórico escolar;
- Carteira de trabalho (digital ou física).

## Passo a passo para se tornar jovem aprendiz

1. Monte um currículo simples. No CAMP você pode [criar seu currículo grátis](/criar-curriculo);
2. Fique de olho nas [vagas de jovem aprendiz](/vagas-jovem-aprendiz) abertas;
3. Fale com a equipe do CAMP para se cadastrar e receber orientação;
4. Participe do processo seletivo e, sendo aprovado, comece a formação.

> Aprender trabalhando é um dos melhores caminhos para começar uma carreira.

## Quer saber mais?

Conheça a página [como ser jovem aprendiz](/jovem-aprendiz) e tire suas dúvidas com a equipe do CAMP Goiânia, que há décadas prepara jovens para o mercado de trabalho.$t$, $t$/assets/exemplo/capa-1.jpg$t$, $t$Jovens estudando juntos em sala do CAMP Goiânia$t$, $t$Primeiro emprego$t$, $t$Equipe CAMP$t$, true, now() - interval '2 days', $t$Como ser jovem aprendiz em Goiânia: guia completo$t$, $t$Veja idade, documentos e passo a passo para se tornar jovem aprendiz em Goiânia e conquistar o primeiro emprego com carteira assinada.$t$, 2)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1002, $t$como-contratar-jovem-aprendiz$t$, $t$Como contratar jovem aprendiz: passo a passo para empresas$t$, $t$Saiba como funciona a contratação de jovem aprendiz, a cota legal e como o CAMP ajuda sua empresa em cada etapa.$t$, $t$Contratar jovem aprendiz é, ao mesmo tempo, **cumprir a lei** e **formar novos talentos** para a sua empresa. Veja como funciona.

## Por que contratar jovem aprendiz

- Cumprimento da cota legal de aprendizagem, quando aplicável ao porte da empresa;
- Formação de profissionais alinhados à cultura da sua empresa;
- Contribuição social: um primeiro emprego muda a vida de um jovem e de sua família.

## Como funciona o contrato

O contrato de aprendizagem tem prazo determinado, com carteira assinada, jornada reduzida compatível com a escola e formação teórica em uma entidade qualificada, como o CAMP. Confirme sempre as regras vigentes com sua assessoria contábil ou jurídica.

## Passo a passo

1. Entre em contato com o CAMP e conte quantos aprendizes a empresa precisa contratar;
2. Definimos juntos o perfil das vagas;
3. Indicamos jovens preparados para o processo seletivo;
4. Acompanhamos a formação e a rotina do aprendiz durante o contrato.

## Fale com a gente

Veja todos os detalhes na página [contratar jovem aprendiz](/contratar-jovem-aprendiz) ou [chame a equipe pelo contato](/contato). O CAMP cuida da parte pedagógica para você focar no seu negócio.$t$, $t$/assets/exemplo/capa-2.jpg$t$, $t$Jovens aprendizes conversando em grupo$t$, $t$Para empresas$t$, $t$Equipe CAMP$t$, true, now() - interval '6 days', $t$Como contratar jovem aprendiz: guia para empresas$t$, $t$Entenda a cota legal, o contrato e o passo a passo para contratar jovem aprendiz em Goiânia com o apoio do CAMP.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1003, $t$5-dicas-para-o-primeiro-curriculo$t$, $t$5 dicas para montar seu primeiro currículo$t$, $t$Nunca trabalhou? Veja como montar um currículo claro e atraente mesmo sem experiência profissional.$t$, $t$Quem está começando não precisa ter experiência para fazer um bom currículo. O segredo é ser **claro, organizado e sincero**.

## 1. Dados de contato corretos

Coloque nome completo, telefone com WhatsApp, e-mail e cidade. Use um e-mail com seu nome, de aparência séria.

## 2. Objetivo direto

Escreva em uma linha o que você procura. Exemplo: *vaga de jovem aprendiz na área administrativa*.

## 3. Formação e cursos

Informe a escola, o ano que está cursando e qualquer curso, oficina ou projeto de que já participou.

## 4. Habilidades e atividades

Mostre o que você sabe fazer: informática básica, comunicação, trabalho em equipe, voluntariado.

## 5. Revise antes de enviar

Releia com calma, corrija erros de português e mantenha tudo em uma página.

## Prático e grátis

No CAMP você pode [criar seu currículo grátis](/criar-curriculo) em poucos minutos e baixar em PDF. Depois, confira as [vagas de jovem aprendiz](/vagas-jovem-aprendiz).$t$, $t$/assets/exemplo/capa-3.jpg$t$, $t$Participantes em atividade do CAMP Goiânia$t$, $t$Carreira$t$, $t$Equipe CAMP$t$, true, now() - interval '11 days', $t$5 dicas para o primeiro currículo (jovem aprendiz)$t$, $t$Dicas simples para montar o primeiro currículo e se candidatar a vagas de jovem aprendiz, mesmo sem experiência.$t$, 1)
on conflict do nothing;

