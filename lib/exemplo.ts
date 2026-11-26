// Gerado a partir de supabase/schema.sql (seção 7). Aparece quando o Supabase ainda não está configurado.
import type { Banner } from './site'
import type { Post } from './posts'

export const EXAMPLE_BANNERS: Banner[] = [
  {
    "id": 2001,
    "desktop": "/assets/exemplo/banner-1-desktop.jpg",
    "mobile": "/assets/exemplo/banner-1-celular.jpg",
    "alt": "Seu primeiro emprego começa aqui: seja jovem aprendiz com o CAMP Goiânia",
    "link": "/jovem-aprendiz",
    "ativo": true
  },
  {
    "id": 2002,
    "desktop": "/assets/exemplo/banner-2-desktop.jpg",
    "mobile": "/assets/exemplo/banner-2-celular.jpg",
    "alt": "Contrate jovem aprendiz sem burocracia com o CAMP Goiânia",
    "link": "/contratar-jovem-aprendiz",
    "ativo": true
  },
  {
    "id": 2003,
    "desktop": "/assets/exemplo/banner-3-desktop.jpg",
    "mobile": "/assets/exemplo/banner-3-celular.jpg",
    "alt": "Curso gratuito para jovens de 15 a 17 anos: inscrições abertas",
    "link": "/scfv#inscricao",
    "ativo": true
  }
]

const DAY = 86_400_000
const ago = (d: number) => new Date(Date.now() - d * DAY).toISOString()

export const EXAMPLE_POSTS: Post[] = [{
  "id": 1001,
  "slug": "como-ser-jovem-aprendiz-em-goiania",
  "titulo": "Como ser jovem aprendiz em Goiânia",
  "categoria": "Primeiro emprego",
  "capa": "/assets/exemplo/capa-1.jpg",
  "capa_alt": "Jovens estudando juntos em sala do CAMP Goiânia",
  "resumo": "Veja quem pode participar e como se tornar jovem aprendiz em Goiânia com o apoio do CAMP.",
  "seo_titulo": "Como ser jovem aprendiz em Goiânia",
  "seo_descricao": "Entenda quem pode ser jovem aprendiz, quais documentos separar e como começar o primeiro emprego com carteira assinada em Goiânia.",
  "conteudo": "O **programa Jovem Aprendiz** abre as portas do primeiro emprego: o jovem trabalha em uma empresa, com carteira assinada, e estuda em um curso de aprendizagem profissional.\n\n## Quem pode participar\n\nJovens a partir de 14 anos, dentro da faixa de idade prevista em lei, que estejam estudando ou tenham concluído o ensino médio.\n\n## Como começar\n\n1. [Crie seu currículo grátis](/criar-curriculo);\n2. Confira as [vagas de jovem aprendiz](/vagas-jovem-aprendiz);\n3. Fale com a equipe do CAMP Goiânia.\n\nSaiba mais em [como ser jovem aprendiz](/jovem-aprendiz).",
  "leitura": 1,
  "autor": "Equipe CAMP",
  "publicado": true,
  "atualizado": "2026-01-01T00:00:00.000Z"
,
  "publicado_em": "__AGO2__"
},{
  "id": 1002,
  "slug": "como-contratar-jovem-aprendiz",
  "titulo": "Como contratar jovem aprendiz",
  "categoria": "Para empresas",
  "capa": "/assets/exemplo/capa-2.jpg",
  "capa_alt": "Jovens aprendizes conversando em grupo",
  "resumo": "Entenda o básico da contratação de jovem aprendiz e como o CAMP ajuda sua empresa.",
  "seo_titulo": "Como contratar jovem aprendiz: guia rápido",
  "seo_descricao": "Veja o básico para contratar jovem aprendiz em Goiânia e como o CAMP apoia sua empresa na seleção e na formação.",
  "conteudo": "Contratar jovem aprendiz é **cumprir a lei** e, ao mesmo tempo, **formar novos talentos** para a sua empresa.\n\n## Como funciona\n\nO contrato de aprendizagem tem prazo determinado, jornada compatível com a escola e formação em uma entidade qualificada, como o CAMP. Confirme as regras vigentes com sua assessoria contábil ou jurídica.\n\n## Como o CAMP ajuda\n\nO CAMP indica jovens preparados, cuida da parte pedagógica e acompanha o aprendiz durante o contrato.\n\nVeja a página [contratar jovem aprendiz](/contratar-jovem-aprendiz) ou [fale com a equipe](/contato).",
  "leitura": 1,
  "autor": "Equipe CAMP",
  "publicado": true,
  "atualizado": "2026-01-01T00:00:00.000Z"
,
  "publicado_em": "__AGO6__"
},{
  "id": 1003,
  "slug": "dicas-para-o-primeiro-curriculo",
  "titulo": "Dicas para o primeiro currículo",
  "categoria": "Carreira",
  "capa": "/assets/exemplo/capa-3.jpg",
  "capa_alt": "Participantes em atividade do CAMP Goiânia",
  "resumo": "Nunca trabalhou? Veja dicas simples para montar um currículo claro, mesmo sem experiência.",
  "seo_titulo": "Dicas para o primeiro currículo (jovem aprendiz)",
  "seo_descricao": "Dicas simples para montar o primeiro currículo e se candidatar a vagas de jovem aprendiz, mesmo sem experiência.",
  "conteudo": "Quem está começando não precisa de experiência para ter um bom currículo. O segredo é ser **claro, organizado e sincero**.\n\n- Coloque nome, telefone com WhatsApp, e-mail e cidade;\n- Escreva em uma linha a vaga que procura;\n- Informe escola, cursos e projetos de que já participou;\n- Liste suas habilidades, como informática e trabalho em equipe;\n- Revise tudo e mantenha em uma página.\n\n[Crie seu currículo grátis](/criar-curriculo) em poucos minutos e veja as [vagas de jovem aprendiz](/vagas-jovem-aprendiz).",
  "leitura": 1,
  "autor": "Equipe CAMP",
  "publicado": true,
  "atualizado": "2026-01-01T00:00:00.000Z"
,
  "publicado_em": "__AGO11__"
}].map((p) => ({ ...p, publicado_em: ago(Number(String(p.publicado_em).replace(/\D/g, ''))) }))
