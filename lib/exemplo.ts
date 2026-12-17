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
  "autor": "Luiz Maximo",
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
  "autor": "Luiz Maximo",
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
  "autor": "Luiz Maximo",
  "publicado": true,
  "atualizado": "2026-01-01T00:00:00.000Z"
,
  "publicado_em": "__AGO11__"
},{
  "id": 1011,
  "slug": "medalha-pedro-ludovico-teixeira-fundadora-do-camp",
  "titulo": "Fundadora do CAMP recebe a Medalha Pedro Ludovico Teixeira",
  "categoria": "Reconhecimento",
  "capa": "/assets/exemplo/capa-3.jpg",
  "capa_alt": "Participantes em atividade do CAMP Goiânia",
  "resumo": "A professora Jadyr Alves de Andrade, fundadora e diretora do CAMP Goiânia, recebeu a maior honraria do Parlamento goiano pelo trabalho com a juventude.",
  "seo_titulo": "Fundadora do CAMP Goiânia recebe a Medalha Pedro Ludovico Teixeira",
  "seo_descricao": "A professora Jadyr Alves de Andrade, fundadora e diretora do CAMP Goiânia, recebeu a Medalha Pedro Ludovico Teixeira, maior honraria da Assembleia Legislativa de Goiás.",
  "conteudo": "A professora **Jadyr Alves de Andrade**, fundadora e diretora do **CAMP Goiânia**, recebeu a **Medalha do Mérito Legislativo Pedro Ludovico Teixeira**, considerada a maior honraria do Parlamento goiano.\n\n## Uma homenagem anunciada na Assembleia\n\nA condecoração foi anunciada durante a Sessão Especial pelos 53 anos do CAMP, realizada em 18 de junho de 2026 na Assembleia Legislativa de Goiás (Alego), por iniciativa da deputada estadual Bia de Lima. O reconhecimento destaca a contribuição da professora para a **inclusão social de jovens goianos em situação de vulnerabilidade**.\n\n## A entrega, dentro do CAMP\n\nComo Jadyr não pôde comparecer à solenidade por motivos de saúde, a deputada levou a medalha pessoalmente até a sede da instituição, na quarta-feira, 1º de julho de 2026. A visita também serviu para entregar **Certificados de Mérito Legislativo** a outros homenageados que não estiveram na sessão.\n\n## O que essa honraria representa para quem estuda no CAMP\n\nPara os jovens, o recado é simples: a aprendizagem profissional que o CAMP oferece desde 1973 é reconhecida pelo poder público como um caminho real de transformação. Quem quer começar a sua própria história pode ver [como ser jovem aprendiz](/jovem-aprendiz) e conferir as [vagas abertas](/vagas-jovem-aprendiz).\n\nPara conhecer o começo dessa trajetória, leia a [história do CAMP Goiânia](/historia).\n\n**Fontes:** [Gabinete da deputada Bia de Lima](https://deputadabiadelima.com.br/no-camp-goiania-bia-de-lima-homenageia-com-medalha-educadora-que-dedicou-a-vida-a-juventude-goiana/) e [Alego](https://portal.al.go.leg.br/noticias-dos-gabinetes/166472/no-camp-goiania-bia-de-lima-homenageia-com-medalha-educadora-que-dedicou-a-vida-a-juventude-goiana).",
  "leitura": 1,
  "autor": "Luiz Maximo",
  "publicado": true,
  "atualizado": "2026-12-17T00:00:00.000Z",
  "publicado_em": "__AGO167__"
},{
  "id": 1012,
  "slug": "sessao-especial-53-anos-do-camp-goiania-na-alego",
  "titulo": "CAMP Goiânia é homenageado na Alego pelos seus 53 anos",
  "categoria": "Reconhecimento",
  "capa": "/assets/p2.jpg",
  "capa_alt": "Jovens do CAMP Goiânia em atividade",
  "resumo": "Sessão Especial reuniu fundadores, professores, estudantes, egressos, jovens aprendizes e famílias: 101 homenageados ao todo.",
  "seo_titulo": "CAMP Goiânia é homenageado na Alego pelos 53 anos",
  "seo_descricao": "Em 18 de junho de 2026, a Assembleia Legislativa de Goiás fez Sessão Especial pelos 53 anos do CAMP Goiânia e reconheceu 101 homenageados.",
  "conteudo": "No dia **18 de junho de 2026**, às 9h, o Auditório Francisco Gedda, na **Assembleia Legislativa de Goiás (Alego)**, recebeu uma Sessão Especial em homenagem aos **53 anos do CAMP Goiânia**. A iniciativa foi da deputada estadual Bia de Lima.\n\n## Quem foi homenageado\n\nA solenidade reconheceu **101 pessoas** que fazem ou fizeram parte da história da instituição:\n\n- fundadores da entidade;\n- professores e técnicos-administrativos;\n- estudantes e egressos;\n- jovens aprendizes;\n- famílias que contribuíram com o trabalho do CAMP.\n\n## Mais de cinco décadas abrindo portas\n\nO CAMP iniciou sua atuação em **1º de julho de 1973**, por iniciativa de Paulo Henrique de Andrade, priorizando educação, recreação, trabalho e alimentação no atendimento ao adolescente e à sua família. Ao longo desse tempo, a instituição se consolidou como referência em **qualificação profissional e inclusão social** na capital.\n\nNa mesma sessão foi anunciada a [Medalha Pedro Ludovico Teixeira à fundadora Jadyr Alves de Andrade](/blog/medalha-pedro-ludovico-teixeira-fundadora-do-camp).\n\n## E você, quer fazer parte?\n\nO CAMP continua preparando jovens para o primeiro emprego e apoiando empresas que querem contratar. Veja [como ser jovem aprendiz](/jovem-aprendiz) ou [como contratar jovem aprendiz](/contratar-jovem-aprendiz).\n\n**Fontes:** [Gabinete da deputada Bia de Lima](https://deputadabiadelima.com.br/bia-de-lima-realiza-sessao-especial-em-homenagem-aos-53-anos-do-circulo-de-apoio-a-aprendizagem-profissional-camp-de-goiania/) e [Alego](https://portal.al.go.leg.br/noticias/165947).",
  "leitura": 1,
  "autor": "Luiz Maximo",
  "publicado": true,
  "atualizado": "2026-12-17T00:00:00.000Z",
  "publicado_em": "__AGO181__"
},{
  "id": 1013,
  "slug": "camp-goiania-utilidade-publica-estadual",
  "titulo": "CAMP Goiânia e o título de utilidade pública estadual",
  "categoria": "Reconhecimento",
  "capa": "/assets/p1.jpg",
  "capa_alt": "Jovens estudando em biblioteca, atividade do CAMP Goiânia",
  "resumo": "Em 2021, a Assembleia Legislativa aprovou, por 22 votos a 0, o projeto que declara o CAMP entidade de utilidade pública.",
  "seo_titulo": "CAMP Goiânia: título de utilidade pública estadual (PL 5568/20)",
  "seo_descricao": "A Alego aprovou em definitivo o projeto de lei 5568/20, que declara o CAMP Goiânia de utilidade pública. Entenda o que isso significa.",
  "conteudo": "Em **dezembro de 2021**, a Assembleia Legislativa de Goiás aprovou em segunda votação, por **22 votos favoráveis e nenhum contrário**, o **projeto de lei nº 5568/20**, do deputado Julio Pina, que declara o **CAMP Goiânia de utilidade pública**. Na época, a matéria seguiu para a sanção da Governadoria.\n\n## O que a justificativa reconheceu\n\nO texto apontou que a entidade cumpre os requisitos da Lei estadual nº 7.371, de 1971, e destacou que o CAMP realiza **assistência social na proteção social básica**, atendendo adolescentes, famílias e idosos, além de promover a **inserção de adolescentes no mundo do trabalho**, de forma articulada com outras políticas públicas.\n\n## O que é o título de utilidade pública\n\nÉ um reconhecimento previsto em lei para organizações sem fins lucrativos cujo trabalho atende ao interesse da coletividade. Ele não é um prêmio em dinheiro: é um selo de credibilidade que ajuda a entidade a firmar parcerias e a prestar contas de forma pública.\n\n> Para conferir o texto da lei sancionada, consulte o portal da Alego.\n\n## Transparência é parte da missão\n\nO CAMP mantém uma página com informações institucionais. Confira em [transparência](/transparencia) e conheça a [história da instituição](/historia).\n\n**Fonte:** [Alego, notícia de 9/12/2021](https://portal.al.go.leg.br/noticias/122192/aprovado-em-definitivo-projeto-que-beneficia-circulo-de-apoio-a-aprendizagem-profissional-de-goiania).",
  "leitura": 1,
  "autor": "Luiz Maximo",
  "publicado": true,
  "atualizado": "2026-12-17T00:00:00.000Z",
  "publicado_em": "__AGO5__"
},{
  "id": 1014,
  "slug": "ryla-rotary-jovens-lideres-no-camp-goiania",
  "titulo": "RYLA: Rotary escolhe o CAMP para formar jovens líderes",
  "categoria": "Parcerias",
  "capa": "/assets/scfv.jpg",
  "capa_alt": "Jovens reunidos em atividade no CAMP Goiânia",
  "resumo": "O Rotary Club Goiânia-Anhanguera realizou o RYLA, o Prêmio Rotário de Liderança Juvenil, com 65 adolescentes no CAMP.",
  "seo_titulo": "RYLA no CAMP Goiânia: liderança juvenil com o Rotary",
  "seo_descricao": "O Rotary Club Goiânia-Anhanguera realizou o RYLA no CAMP, com 65 adolescentes de 14 a 16 anos. Veja como foi.",
  "conteudo": "O **CAMP Goiânia** foi a instituição escolhida pelo **Rotary Club de Goiânia-Anhanguera** (distrito 4530) para sediar o **RYLA**, sigla em inglês do **Prêmio Rotário de Liderança Juvenil**, programa do Rotary que desenvolve habilidades de liderança em jovens.\n\n## Como foi o evento\n\n- **65 adolescentes**, de 14 a 16 anos, participaram em dois dias de atividades;\n- as inscrições foram abertas, sem processo de seleção;\n- os temas foram o Rotary, o voluntariado, o compromisso dos jovens com a sociedade e com a própria vida e a importância de estar em grupos seguros.\n\n## Por que o CAMP?\n\nSegundo o relato do clube, a direção e os professores demonstraram interesse e apoio, e os alunos se animaram ao saber do objetivo. O CAMP também já havia recebido uma edição do RYLA em 2019-20, e o clube retornou à instituição. Uma das metas é fundar um **Interact**, o clube de serviço para jovens do Rotary.\n\n## Liderança também se aprende\n\nLiderança, trabalho em equipe e voluntariado fazem parte da formação que o jovem leva para o primeiro emprego. Veja o que o CAMP oferece em [Programas](/scfv) e conheça o caminho do [jovem aprendiz](/jovem-aprendiz).\n\n**Fonte:** [Rotary Club de Osasco, relato do RYLA](https://www.rotaryosasco.org.br/ryla-um-programa-versatil-com-foco-nas-habilidades-de-lideranca/).",
  "leitura": 1,
  "autor": "Luiz Maximo",
  "publicado": true,
  "atualizado": "2026-12-17T00:00:00.000Z",
  "publicado_em": "__AGO4__"
},{
  "id": 1015,
  "slug": "cebas-o-que-e-e-por-que-importa",
  "titulo": "CEBAS: o que é e por que importa para uma entidade como o CAMP",
  "categoria": "Transparência",
  "capa": "/assets/exemplo/capa-1.jpg",
  "capa_alt": "Jovens estudando juntos em sala do CAMP Goiânia",
  "resumo": "Entenda a certificação federal para entidades de assistência social e o que consta no registro do CAMP no Mapa das OSC.",
  "seo_titulo": "CEBAS e Mapa das OSC: certificações do CAMP Goiânia",
  "seo_descricao": "O que é o CEBAS, o que o Mapa das OSC mostra sobre o CAMP Goiânia (CNPJ 01.283.274/0001-06) e como consultar a situação atual.",
  "conteudo": "Quando uma organização sem fins lucrativos mostra seus títulos e certificações, ela está dizendo ao público: **nosso trabalho pode ser conferido**. Veja o que consta sobre o CAMP Goiânia.\n\n## O que o Mapa das OSC mostra\n\nO **Mapa das Organizações da Sociedade Civil**, do Ipea, lista o CAMP (**CNPJ 01.283.274/0001-06**), como associação privada com sede no Centro de Goiânia, atividade de **serviços de assistência social sem alojamento** e situação cadastral ativa. Entre as titulações, o mapa registra o **CEBAS – Assistência Social**, com validade de **24/07/2015 a 23/07/2018**.\n\n## O que é o CEBAS\n\nA Certificação de Entidades Beneficentes de Assistência Social, em linhas gerais, é concedida pelo governo federal a entidades que atuam em assistência social, saúde ou educação e cumprem requisitos legais. Ela está ligada a benefícios como a isenção de determinadas contribuições, desde que a entidade aplique seus recursos na finalidade social.\n\n## Como conferir a situação atual\n\nAs datas acima são as que aparecem no Mapa das OSC. Para saber a situação **atual** de qualquer certificação, a fonte confiável é o órgão certificador e os portais oficiais de transparência. Você também encontra informações do CAMP na página de [transparência](/transparencia).\n\n## Outros reconhecimentos\n\nLeia também sobre o [título de utilidade pública estadual](/blog/camp-goiania-utilidade-publica-estadual) e a [Medalha Pedro Ludovico Teixeira](/blog/medalha-pedro-ludovico-teixeira-fundadora-do-camp).\n\n**Fonte:** [Mapa das OSC (Ipea)](https://mapaosc.ipea.gov.br/detalhar/773767).",
  "leitura": 1,
  "autor": "Luiz Maximo",
  "publicado": true,
  "atualizado": "2026-12-17T00:00:00.000Z",
  "publicado_em": "__AGO3__"
},{
  "id": 1016,
  "slug": "reconhecimentos-ao-camp-goiania-linha-do-tempo",
  "titulo": "Reconhecimentos ao CAMP Goiânia: uma linha do tempo",
  "categoria": "Reconhecimento",
  "capa": "/assets/contratar.jpg",
  "capa_alt": "Equipe e jovens do CAMP Goiânia",
  "resumo": "Do CEBAS à Medalha Pedro Ludovico Teixeira: reunimos em um só lugar os reconhecimentos públicos ao trabalho do CAMP.",
  "seo_titulo": "Reconhecimentos ao CAMP Goiânia: linha do tempo",
  "seo_descricao": "Veja os reconhecimentos públicos ao CAMP Goiânia: CEBAS, utilidade pública estadual, Sessão Especial na Alego e Medalha Pedro Ludovico Teixeira.",
  "conteudo": "Desde **1973**, o CAMP Goiânia prepara adolescentes e jovens para o mundo do trabalho. Ao longo dessa história, o poder público registrou o valor desse trabalho em diferentes momentos. Esta é a linha do tempo dos reconhecimentos que conseguimos confirmar em fontes públicas.\n\n## 2015: CEBAS – Assistência Social\n\nO Mapa das OSC registra a certificação com validade de 24/07/2015 a 23/07/2018. Entenda em [CEBAS: o que é e por que importa](/blog/cebas-o-que-e-e-por-que-importa).\n\n## 2021: utilidade pública estadual\n\nA Assembleia Legislativa aprovou, por 22 votos a 0, o projeto que declara o CAMP entidade de utilidade pública. Leia [mais sobre o título](/blog/camp-goiania-utilidade-publica-estadual).\n\n## 2026: Sessão Especial pelos 53 anos\n\nEm 18 de junho, a Alego homenageou **101 pessoas** ligadas à história do CAMP. Veja os [detalhes da sessão](/blog/sessao-especial-53-anos-do-camp-goiania-na-alego).\n\n## 2026: Medalha Pedro Ludovico Teixeira\n\nA fundadora e diretora, professora Jadyr Alves de Andrade, recebeu a maior honraria do Parlamento goiano. [Leia a matéria](/blog/medalha-pedro-ludovico-teixeira-fundadora-do-camp).\n\n## Parcerias que formam líderes\n\nO CAMP também recebeu o [RYLA, programa de liderança juvenil do Rotary](/blog/ryla-rotary-jovens-lideres-no-camp-goiania).\n\n## O reconhecimento que mais importa\n\nSão os milhares de jovens que tiveram no CAMP o primeiro emprego. Se você quer ser o próximo, veja [como ser jovem aprendiz](/jovem-aprendiz); se tem uma empresa, conheça o [passo a passo para contratar](/contratar-jovem-aprendiz).\n\n*Conhece outro reconhecimento ao CAMP? Fale com a gente em [contato](/contato).*",
  "leitura": 1,
  "autor": "Luiz Maximo",
  "publicado": true,
  "atualizado": "2026-12-17T00:00:00.000Z",
  "publicado_em": "__AGO1__"
}].map((p) => ({ ...p, publicado_em: ago(Number(String(p.publicado_em).replace(/\D/g, ''))) }))
