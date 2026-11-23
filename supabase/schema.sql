-- CAMP Goiânia: rode este script no Supabase (SQL Editor > New query > Run)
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
