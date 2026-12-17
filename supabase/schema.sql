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

Saiba mais em [como ser jovem aprendiz](/jovem-aprendiz).$t$, $t$/assets/exemplo/capa-1.jpg$t$, $t$Jovens estudando juntos em sala do CAMP Goiânia$t$, $t$Primeiro emprego$t$, $t$Luiz Maximo$t$, true, now() - interval '2 days', $t$Como ser jovem aprendiz em Goiânia$t$, $t$Entenda quem pode ser jovem aprendiz, quais documentos separar e como começar o primeiro emprego com carteira assinada em Goiânia.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1002, $t$como-contratar-jovem-aprendiz$t$, $t$Como contratar jovem aprendiz$t$, $t$Entenda o básico da contratação de jovem aprendiz e como o CAMP ajuda sua empresa.$t$, $t$Contratar jovem aprendiz é **cumprir a lei** e, ao mesmo tempo, **formar novos talentos** para a sua empresa.

## Como funciona

O contrato de aprendizagem tem prazo determinado, jornada compatível com a escola e formação em uma entidade qualificada, como o CAMP. Confirme as regras vigentes com sua assessoria contábil ou jurídica.

## Como o CAMP ajuda

O CAMP indica jovens preparados, cuida da parte pedagógica e acompanha o aprendiz durante o contrato.

Veja a página [contratar jovem aprendiz](/contratar-jovem-aprendiz) ou [fale com a equipe](/contato).$t$, $t$/assets/exemplo/capa-2.jpg$t$, $t$Jovens aprendizes conversando em grupo$t$, $t$Para empresas$t$, $t$Luiz Maximo$t$, true, now() - interval '6 days', $t$Como contratar jovem aprendiz: guia rápido$t$, $t$Veja o básico para contratar jovem aprendiz em Goiânia e como o CAMP apoia sua empresa na seleção e na formação.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1003, $t$dicas-para-o-primeiro-curriculo$t$, $t$Dicas para o primeiro currículo$t$, $t$Nunca trabalhou? Veja dicas simples para montar um currículo claro, mesmo sem experiência.$t$, $t$Quem está começando não precisa de experiência para ter um bom currículo. O segredo é ser **claro, organizado e sincero**.

- Coloque nome, telefone com WhatsApp, e-mail e cidade;
- Escreva em uma linha a vaga que procura;
- Informe escola, cursos e projetos de que já participou;
- Liste suas habilidades, como informática e trabalho em equipe;
- Revise tudo e mantenha em uma página.

[Crie seu currículo grátis](/criar-curriculo) em poucos minutos e veja as [vagas de jovem aprendiz](/vagas-jovem-aprendiz).$t$, $t$/assets/exemplo/capa-3.jpg$t$, $t$Participantes em atividade do CAMP Goiânia$t$, $t$Carreira$t$, $t$Luiz Maximo$t$, true, now() - interval '11 days', $t$Dicas para o primeiro currículo (jovem aprendiz)$t$, $t$Dicas simples para montar o primeiro currículo e se candidatar a vagas de jovem aprendiz, mesmo sem experiência.$t$, 1)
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

-- 13) -- Posts sobre reconhecimentos ao CAMP Goiânia (assinatura: Luiz Maximo). Pode rodar mais de uma vez.

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1011, $t$medalha-pedro-ludovico-teixeira-fundadora-do-camp$t$, $t$Fundadora do CAMP recebe a Medalha Pedro Ludovico Teixeira$t$, $t$A professora Jadyr Alves de Andrade, fundadora e diretora do CAMP Goiânia, recebeu a maior honraria do Parlamento goiano pelo trabalho com a juventude.$t$, $t$A professora **Jadyr Alves de Andrade**, fundadora e diretora do **CAMP Goiânia**, recebeu a **Medalha do Mérito Legislativo Pedro Ludovico Teixeira**, considerada a maior honraria do Parlamento goiano.

## Uma homenagem anunciada na Assembleia

A condecoração foi anunciada durante a Sessão Especial pelos 53 anos do CAMP, realizada em 18 de junho de 2026 na Assembleia Legislativa de Goiás (Alego), por iniciativa da deputada estadual Bia de Lima. O reconhecimento destaca a contribuição da professora para a **inclusão social de jovens goianos em situação de vulnerabilidade**.

## A entrega, dentro do CAMP

Como Jadyr não pôde comparecer à solenidade por motivos de saúde, a deputada levou a medalha pessoalmente até a sede da instituição, na quarta-feira, 1º de julho de 2026. A visita também serviu para entregar **Certificados de Mérito Legislativo** a outros homenageados que não estiveram na sessão.

## O que essa honraria representa para quem estuda no CAMP

Para os jovens, o recado é simples: a aprendizagem profissional que o CAMP oferece desde 1973 é reconhecida pelo poder público como um caminho real de transformação. Quem quer começar a sua própria história pode ver [como ser jovem aprendiz](/jovem-aprendiz) e conferir as [vagas abertas](/vagas-jovem-aprendiz).

Para conhecer o começo dessa trajetória, leia a [história do CAMP Goiânia](/historia).

**Fontes:** [Gabinete da deputada Bia de Lima](https://deputadabiadelima.com.br/no-camp-goiania-bia-de-lima-homenageia-com-medalha-educadora-que-dedicou-a-vida-a-juventude-goiana/) e [Alego](https://portal.al.go.leg.br/noticias-dos-gabinetes/166472/no-camp-goiania-bia-de-lima-homenageia-com-medalha-educadora-que-dedicou-a-vida-a-juventude-goiana).$t$, $t$/assets/exemplo/capa-3.jpg$t$, $t$Participantes em atividade do CAMP Goiânia$t$, $t$Reconhecimento$t$, $t$Luiz Maximo$t$, true, now() - interval '167 days', $t$Fundadora do CAMP Goiânia recebe a Medalha Pedro Ludovico Teixeira$t$, $t$A professora Jadyr Alves de Andrade, fundadora e diretora do CAMP Goiânia, recebeu a Medalha Pedro Ludovico Teixeira, maior honraria da Assembleia Legislativa de Goiás.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1012, $t$sessao-especial-53-anos-do-camp-goiania-na-alego$t$, $t$CAMP Goiânia é homenageado na Alego pelos seus 53 anos$t$, $t$Sessão Especial reuniu fundadores, professores, estudantes, egressos, jovens aprendizes e famílias: 101 homenageados ao todo.$t$, $t$No dia **18 de junho de 2026**, às 9h, o Auditório Francisco Gedda, na **Assembleia Legislativa de Goiás (Alego)**, recebeu uma Sessão Especial em homenagem aos **53 anos do CAMP Goiânia**. A iniciativa foi da deputada estadual Bia de Lima.

## Quem foi homenageado

A solenidade reconheceu **101 pessoas** que fazem ou fizeram parte da história da instituição:

- fundadores da entidade;
- professores e técnicos-administrativos;
- estudantes e egressos;
- jovens aprendizes;
- famílias que contribuíram com o trabalho do CAMP.

## Mais de cinco décadas abrindo portas

O CAMP iniciou sua atuação em **1º de julho de 1973**, por iniciativa de Paulo Henrique de Andrade, priorizando educação, recreação, trabalho e alimentação no atendimento ao adolescente e à sua família. Ao longo desse tempo, a instituição se consolidou como referência em **qualificação profissional e inclusão social** na capital.

Na mesma sessão foi anunciada a [Medalha Pedro Ludovico Teixeira à fundadora Jadyr Alves de Andrade](/blog/medalha-pedro-ludovico-teixeira-fundadora-do-camp).

## E você, quer fazer parte?

O CAMP continua preparando jovens para o primeiro emprego e apoiando empresas que querem contratar. Veja [como ser jovem aprendiz](/jovem-aprendiz) ou [como contratar jovem aprendiz](/contratar-jovem-aprendiz).

**Fontes:** [Gabinete da deputada Bia de Lima](https://deputadabiadelima.com.br/bia-de-lima-realiza-sessao-especial-em-homenagem-aos-53-anos-do-circulo-de-apoio-a-aprendizagem-profissional-camp-de-goiania/) e [Alego](https://portal.al.go.leg.br/noticias/165947).$t$, $t$/assets/p2.jpg$t$, $t$Jovens do CAMP Goiânia em atividade$t$, $t$Reconhecimento$t$, $t$Luiz Maximo$t$, true, now() - interval '181 days', $t$CAMP Goiânia é homenageado na Alego pelos 53 anos$t$, $t$Em 18 de junho de 2026, a Assembleia Legislativa de Goiás fez Sessão Especial pelos 53 anos do CAMP Goiânia e reconheceu 101 homenageados.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1013, $t$camp-goiania-utilidade-publica-estadual$t$, $t$CAMP Goiânia e o título de utilidade pública estadual$t$, $t$Em 2021, a Assembleia Legislativa aprovou, por 22 votos a 0, o projeto que declara o CAMP entidade de utilidade pública.$t$, $t$Em **dezembro de 2021**, a Assembleia Legislativa de Goiás aprovou em segunda votação, por **22 votos favoráveis e nenhum contrário**, o **projeto de lei nº 5568/20**, do deputado Julio Pina, que declara o **CAMP Goiânia de utilidade pública**. Na época, a matéria seguiu para a sanção da Governadoria.

## O que a justificativa reconheceu

O texto apontou que a entidade cumpre os requisitos da Lei estadual nº 7.371, de 1971, e destacou que o CAMP realiza **assistência social na proteção social básica**, atendendo adolescentes, famílias e idosos, além de promover a **inserção de adolescentes no mundo do trabalho**, de forma articulada com outras políticas públicas.

## O que é o título de utilidade pública

É um reconhecimento previsto em lei para organizações sem fins lucrativos cujo trabalho atende ao interesse da coletividade. Ele não é um prêmio em dinheiro: é um selo de credibilidade que ajuda a entidade a firmar parcerias e a prestar contas de forma pública.

> Para conferir o texto da lei sancionada, consulte o portal da Alego.

## Transparência é parte da missão

O CAMP mantém uma página com informações institucionais. Confira em [transparência](/transparencia) e conheça a [história da instituição](/historia).

**Fonte:** [Alego, notícia de 9/12/2021](https://portal.al.go.leg.br/noticias/122192/aprovado-em-definitivo-projeto-que-beneficia-circulo-de-apoio-a-aprendizagem-profissional-de-goiania).$t$, $t$/assets/p1.jpg$t$, $t$Jovens estudando em biblioteca, atividade do CAMP Goiânia$t$, $t$Reconhecimento$t$, $t$Luiz Maximo$t$, true, now() - interval '5 days', $t$CAMP Goiânia: título de utilidade pública estadual (PL 5568/20)$t$, $t$A Alego aprovou em definitivo o projeto de lei 5568/20, que declara o CAMP Goiânia de utilidade pública. Entenda o que isso significa.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1014, $t$ryla-rotary-jovens-lideres-no-camp-goiania$t$, $t$RYLA: Rotary escolhe o CAMP para formar jovens líderes$t$, $t$O Rotary Club Goiânia-Anhanguera realizou o RYLA, o Prêmio Rotário de Liderança Juvenil, com 65 adolescentes no CAMP.$t$, $t$O **CAMP Goiânia** foi a instituição escolhida pelo **Rotary Club de Goiânia-Anhanguera** (distrito 4530) para sediar o **RYLA**, sigla em inglês do **Prêmio Rotário de Liderança Juvenil**, programa do Rotary que desenvolve habilidades de liderança em jovens.

## Como foi o evento

- **65 adolescentes**, de 14 a 16 anos, participaram em dois dias de atividades;
- as inscrições foram abertas, sem processo de seleção;
- os temas foram o Rotary, o voluntariado, o compromisso dos jovens com a sociedade e com a própria vida e a importância de estar em grupos seguros.

## Por que o CAMP?

Segundo o relato do clube, a direção e os professores demonstraram interesse e apoio, e os alunos se animaram ao saber do objetivo. O CAMP também já havia recebido uma edição do RYLA em 2019-20, e o clube retornou à instituição. Uma das metas é fundar um **Interact**, o clube de serviço para jovens do Rotary.

## Liderança também se aprende

Liderança, trabalho em equipe e voluntariado fazem parte da formação que o jovem leva para o primeiro emprego. Veja o que o CAMP oferece em [Programas](/scfv) e conheça o caminho do [jovem aprendiz](/jovem-aprendiz).

**Fonte:** [Rotary Club de Osasco, relato do RYLA](https://www.rotaryosasco.org.br/ryla-um-programa-versatil-com-foco-nas-habilidades-de-lideranca/).$t$, $t$/assets/scfv.jpg$t$, $t$Jovens reunidos em atividade no CAMP Goiânia$t$, $t$Parcerias$t$, $t$Luiz Maximo$t$, true, now() - interval '4 days', $t$RYLA no CAMP Goiânia: liderança juvenil com o Rotary$t$, $t$O Rotary Club Goiânia-Anhanguera realizou o RYLA no CAMP, com 65 adolescentes de 14 a 16 anos. Veja como foi.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1015, $t$cebas-o-que-e-e-por-que-importa$t$, $t$CEBAS: o que é e por que importa para uma entidade como o CAMP$t$, $t$Entenda a certificação federal para entidades de assistência social e o que consta no registro do CAMP no Mapa das OSC.$t$, $t$Quando uma organização sem fins lucrativos mostra seus títulos e certificações, ela está dizendo ao público: **nosso trabalho pode ser conferido**. Veja o que consta sobre o CAMP Goiânia.

## O que o Mapa das OSC mostra

O **Mapa das Organizações da Sociedade Civil**, do Ipea, lista o CAMP (**CNPJ 01.283.274/0001-06**), como associação privada com sede no Centro de Goiânia, atividade de **serviços de assistência social sem alojamento** e situação cadastral ativa. Entre as titulações, o mapa registra o **CEBAS – Assistência Social**, com validade de **24/07/2015 a 23/07/2018**.

## O que é o CEBAS

A Certificação de Entidades Beneficentes de Assistência Social, em linhas gerais, é concedida pelo governo federal a entidades que atuam em assistência social, saúde ou educação e cumprem requisitos legais. Ela está ligada a benefícios como a isenção de determinadas contribuições, desde que a entidade aplique seus recursos na finalidade social.

## Como conferir a situação atual

As datas acima são as que aparecem no Mapa das OSC. Para saber a situação **atual** de qualquer certificação, a fonte confiável é o órgão certificador e os portais oficiais de transparência. Você também encontra informações do CAMP na página de [transparência](/transparencia).

## Outros reconhecimentos

Leia também sobre o [título de utilidade pública estadual](/blog/camp-goiania-utilidade-publica-estadual) e a [Medalha Pedro Ludovico Teixeira](/blog/medalha-pedro-ludovico-teixeira-fundadora-do-camp).

**Fonte:** [Mapa das OSC (Ipea)](https://mapaosc.ipea.gov.br/detalhar/773767).$t$, $t$/assets/exemplo/capa-1.jpg$t$, $t$Jovens estudando juntos em sala do CAMP Goiânia$t$, $t$Transparência$t$, $t$Luiz Maximo$t$, true, now() - interval '3 days', $t$CEBAS e Mapa das OSC: certificações do CAMP Goiânia$t$, $t$O que é o CEBAS, o que o Mapa das OSC mostra sobre o CAMP Goiânia (CNPJ 01.283.274/0001-06) e como consultar a situação atual.$t$, 1)
on conflict do nothing;

insert into public.posts (id, slug, titulo, resumo, conteudo, capa, capa_alt, categoria, autor, publicado, publicado_em, seo_titulo, seo_descricao, leitura)
values (1016, $t$reconhecimentos-ao-camp-goiania-linha-do-tempo$t$, $t$Reconhecimentos ao CAMP Goiânia: uma linha do tempo$t$, $t$Do CEBAS à Medalha Pedro Ludovico Teixeira: reunimos em um só lugar os reconhecimentos públicos ao trabalho do CAMP.$t$, $t$Desde **1973**, o CAMP Goiânia prepara adolescentes e jovens para o mundo do trabalho. Ao longo dessa história, o poder público registrou o valor desse trabalho em diferentes momentos. Esta é a linha do tempo dos reconhecimentos que conseguimos confirmar em fontes públicas.

## 2015: CEBAS – Assistência Social

O Mapa das OSC registra a certificação com validade de 24/07/2015 a 23/07/2018. Entenda em [CEBAS: o que é e por que importa](/blog/cebas-o-que-e-e-por-que-importa).

## 2021: utilidade pública estadual

A Assembleia Legislativa aprovou, por 22 votos a 0, o projeto que declara o CAMP entidade de utilidade pública. Leia [mais sobre o título](/blog/camp-goiania-utilidade-publica-estadual).

## 2026: Sessão Especial pelos 53 anos

Em 18 de junho, a Alego homenageou **101 pessoas** ligadas à história do CAMP. Veja os [detalhes da sessão](/blog/sessao-especial-53-anos-do-camp-goiania-na-alego).

## 2026: Medalha Pedro Ludovico Teixeira

A fundadora e diretora, professora Jadyr Alves de Andrade, recebeu a maior honraria do Parlamento goiano. [Leia a matéria](/blog/medalha-pedro-ludovico-teixeira-fundadora-do-camp).

## Parcerias que formam líderes

O CAMP também recebeu o [RYLA, programa de liderança juvenil do Rotary](/blog/ryla-rotary-jovens-lideres-no-camp-goiania).

## O reconhecimento que mais importa

São os milhares de jovens que tiveram no CAMP o primeiro emprego. Se você quer ser o próximo, veja [como ser jovem aprendiz](/jovem-aprendiz); se tem uma empresa, conheça o [passo a passo para contratar](/contratar-jovem-aprendiz).

*Conhece outro reconhecimento ao CAMP? Fale com a gente em [contato](/contato).*$t$, $t$/assets/contratar.jpg$t$, $t$Equipe e jovens do CAMP Goiânia$t$, $t$Reconhecimento$t$, $t$Luiz Maximo$t$, true, now() - interval '1 days', $t$Reconhecimentos ao CAMP Goiânia: linha do tempo$t$, $t$Veja os reconhecimentos públicos ao CAMP Goiânia: CEBAS, utilidade pública estadual, Sessão Especial na Alego e Medalha Pedro Ludovico Teixeira.$t$, 1)
on conflict do nothing;

-- Assina todos os posts do blog como Luiz Maximo
update public.posts set autor = 'Luiz Maximo';

-- 14) Nome de exibição do usuário (assinatura dos posts do usuário de Blog). Pode rodar de novo.
alter table public.admin_users add column if not exists nome text not null default '';
