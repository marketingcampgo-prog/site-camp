-- CAMP Goiânia: rode este script no Supabase (SQL Editor > New query > Run)

-- 1) Tabela de dados do site (conteúdo, usuários, configurações)
create table if not exists public.site_data (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Segurança: RLS ligado e SEM políticas = ninguém acessa pela chave pública (anon/publishable).
-- Só o servidor do site, com a chave SECRETA, lê e grava.
alter table public.site_data enable row level security;

-- Conteúdo inicial (as vagas de exemplo entram desativadas)
insert into public.site_data (key, value)
values ('site', $json${
  "config": {
    "prazoInscricao": "30/09/2026",
    "telefone": "(62) 3225-2331",
    "whatsappVendas": "556281970461",
    "whatsappGeral": "5562982177536",
    "instagram": "https://www.instagram.com/camp_go/",
    "facebook": "https://www.facebook.com/CampGoiania/?locale=pt_BR",
    "inscricaoUrl": ""
  },
  "banners": [],
  "vagas": [
    {
      "id": 1,
      "empresa": "Empresa parceira (exemplo)",
      "titulo": "Jovem Aprendiz Administrativo",
      "area": "Administrativo",
      "local": "Goiânia, GO",
      "carga": "4h/dia · Seg a Sex",
      "link": "",
      "ativa": false
    },
    {
      "id": 2,
      "empresa": "Empresa parceira (exemplo)",
      "titulo": "Jovem Aprendiz Comercial",
      "area": "Comercial",
      "local": "Goiânia, GO",
      "carga": "4h/dia · Seg a Sex",
      "link": "",
      "ativa": false
    },
    {
      "id": 3,
      "empresa": "Empresa parceira (exemplo)",
      "titulo": "Jovem Aprendiz Logística",
      "area": "Logística",
      "local": "Goiânia, GO",
      "carga": "6h/dia · Seg a Sex",
      "link": "",
      "ativa": false
    }
  ]
}$json$::jsonb)
on conflict (key) do nothing;

-- 2) Bucket público para as imagens dos banners (só o servidor envia; qualquer pessoa pode ver)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('banners', 'banners', true, 3145728, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
