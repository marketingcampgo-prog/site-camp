/**
 * Páginas de apoio de SEO: cada uma responde a uma busca real sobre
 * "se tornar jovem aprendiz" ou "contratar jovem aprendiz".
 * Base legal: Lei nº 10.097/2000 e CLT, arts. 428 a 433.
 */
export interface Secao { h: string; p?: string[]; ul?: string[]; ol?: string[] }
export interface Tema {
  slug: string
  publico: 'jovem' | 'empresa'
  metaTitle: string
  description: string
  h1: string
  lead: string
  secoes: Secao[]
  faq: { q: string; a: string }[]
  relacionados: [string, string][]
  calculadora?: boolean
}

const NOTA = 'As informações têm caráter geral e podem variar conforme o caso, convenções coletivas e mudanças na lei. Em caso de dúvida, consulte o CAMP Goiânia ou um profissional de contabilidade/jurídico.'
export const NOTA_LEGAL = NOTA

export const TEMAS: Tema[] = [
  {
    slug: 'documentos-jovem-aprendiz',
    publico: 'jovem',
    metaTitle: 'Documentos para Jovem Aprendiz: Lista Completa | CAMP Goiânia',
    description: 'Quais documentos levar para se tornar jovem aprendiz? Veja a lista de RG, CPF, comprovante de residência, escolaridade e carteira de trabalho, e dicas do CAMP Goiânia.',
    h1: 'Documentos para jovem aprendiz: o que levar',
    lead: 'Quem quer se tornar jovem aprendiz ganha tempo ao deixar a papelada pronta. Veja os documentos mais pedidos pelas empresas e pelas instituições formadoras.',
    secoes: [
      {
        h: 'Lista de documentos mais pedidos',
        ul: [
          'RG e CPF (original e cópia);',
          'Comprovante de residência atualizado;',
          'Comprovante de escolaridade: declaração de matrícula, boletim ou histórico escolar;',
          'Carteira de Trabalho (CTPS), que hoje pode ser a digital;',
          'Currículo simples, com seus dados e objetivos;',
          'Para menores de 18 anos, o responsável legal costuma assinar o contrato junto com o jovem, então leve também o documento dele;',
          'Para pessoas com deficiência, laudo médico, quando solicitado pela empresa.',
        ],
      },
      {
        h: 'Como se preparar',
        ol: [
          'Reúna os documentos em uma pasta e tire fotos nítidas para enviar pelo celular;',
          'Se não tiver a Carteira de Trabalho, emita a versão digital pelo aplicativo oficial;',
          'Peça na escola a declaração de matrícula e confira se o nome e a data estão corretos;',
          'Monte seu currículo: no CAMP você pode criar o seu de graça, em PDF.',
        ],
      },
      {
        h: 'Atenção',
        p: ['Cada empresa e cada programa de aprendizagem pode pedir documentos adicionais. Por isso, confirme a lista na vaga ou com a equipe do CAMP antes de levar.', NOTA],
      },
    ],
    faq: [
      { q: 'Preciso de Carteira de Trabalho para ser jovem aprendiz?', a: 'Sim, o contrato de aprendizagem é registrado na carteira de trabalho. Se você ainda não tem, pode emitir a Carteira de Trabalho Digital.' },
      { q: 'Preciso estar estudando para ser jovem aprendiz?', a: 'Em regra, sim: quem ainda não concluiu o ensino médio deve estar matriculado e frequentando a escola. Quem já concluiu os estudos básicos também pode participar.' },
      { q: 'Menor de 18 anos pode assinar o contrato sozinho?', a: 'Não. Para menores de 18 anos, o responsável legal participa e assina junto com o jovem e a empresa.' },
    ],
    relacionados: [['Como ser jovem aprendiz', '/jovem-aprendiz'], ['Criar currículo grátis', '/criar-curriculo'], ['Vagas de jovem aprendiz', '/vagas-jovem-aprendiz']],
  },
  {
    slug: 'salario-e-direitos-jovem-aprendiz',
    publico: 'jovem',
    metaTitle: 'Salário e Direitos do Jovem Aprendiz: Guia Rápido | CAMP Goiânia',
    description: 'Quanto ganha um jovem aprendiz? Entenda salário mínimo-hora, jornada de 4 a 6 horas, FGTS de 2%, 13º, férias, vale-transporte e duração do contrato.',
    h1: 'Salário e direitos do jovem aprendiz',
    lead: 'O jovem aprendiz tem carteira assinada e direitos garantidos por lei. Entenda como funcionam o salário, a jornada e os benefícios do contrato de aprendizagem.',
    secoes: [
      {
        h: 'Quanto ganha um jovem aprendiz?',
        p: ['O salário é calculado pelo salário mínimo-hora, proporcional às horas trabalhadas. Por isso, quem trabalha jornada reduzida recebe de forma proporcional. Algumas empresas, convenções coletivas ou pisos estaduais pagam um valor maior, o que é permitido e comum.'],
      },
      {
        h: 'Principais direitos',
        ul: [
          'Registro na Carteira de Trabalho e contrato por escrito;',
          'Salário mínimo-hora, no mínimo;',
          'FGTS com alíquota de 2%;',
          '13º salário proporcional;',
          'Férias, preferencialmente junto com as férias escolares;',
          'Vale-transporte e repouso semanal remunerado;',
          'Contribuição ao INSS (o tempo conta para a aposentadoria);',
          'Certificado de qualificação profissional ao final do curso.',
        ],
      },
      {
        h: 'Jornada e duração do contrato',
        p: ['A jornada é reduzida para o jovem poder estudar: em geral até 6 horas por dia, e até 8 horas para quem já concluiu o ensino médio, contando o tempo de aula teórica. O contrato de aprendizagem tem prazo determinado de, no máximo, 2 anos. Para pessoas com deficiência, a idade máxima e o limite de 2 anos não se aplicam.', NOTA],
      },
    ],
    faq: [
      { q: 'Jovem aprendiz tem 13º e férias?', a: 'Sim. O aprendiz tem direito ao 13º salário proporcional e a férias, que devem coincidir, preferencialmente, com as férias escolares.' },
      { q: 'O tempo como jovem aprendiz conta para a aposentadoria?', a: 'Sim. O contrato é registrado na carteira e há contribuição previdenciária, então o período conta como tempo de contribuição.' },
      { q: 'Posso trabalhar à noite sendo menor de 18 anos?', a: 'Não. A lei proíbe o trabalho noturno, perigoso ou insalubre para menores de 18 anos, e o horário não pode atrapalhar a frequência escolar.' },
    ],
    relacionados: [['Como ser jovem aprendiz', '/jovem-aprendiz'], ['Documentos necessários', '/documentos-jovem-aprendiz'], ['Vagas abertas', '/vagas-jovem-aprendiz']],
  },
  {
    slug: 'cota-jovem-aprendiz',
    publico: 'empresa',
    metaTitle: 'Cota de Jovem Aprendiz: Calculadora para Empresas | CAMP Goiânia',
    description: 'Calcule quantos jovens aprendizes sua empresa deve contratar. Entenda a cota de 5% a 15% da Lei da Aprendizagem e como o CAMP Goiânia ajuda.',
    h1: 'Cota de jovem aprendiz: quantos contratar?',
    lead: 'Empresas de médio e grande porte devem contratar aprendizes entre 5% e 15% das funções que exigem formação profissional. Use a calculadora e tenha uma estimativa.',
    calculadora: true,
    secoes: [
      {
        h: 'Como a cota é calculada',
        p: ['A Lei da Aprendizagem (Lei nº 10.097/2000) e a CLT (art. 429) definem que o número de aprendizes fica entre 5% e 15% do total de trabalhadores cujas funções demandem formação profissional. Frações no cálculo da porcentagem dão lugar à contratação de mais um aprendiz.',
          'Algumas funções, como cargos de direção, gerência ou de confiança, entre outras previstas em lei, não entram na base de cálculo. Por isso, o resultado exato depende da análise das funções da sua empresa.'],
      },
      {
        h: 'Quem precisa cumprir a cota?',
        p: ['A obrigação vale para empresas de médio e grande porte. Microempresas e empresas de pequeno porte não são obrigadas, mas podem contratar aprendizes de forma voluntária e aproveitar os benefícios do contrato.'],
      },
      {
        h: 'Como o CAMP ajuda',
        ul: ['Indica jovens preparados para o processo seletivo;', 'Cuida da parte pedagógica e da formação teórica;', 'Acompanha o aprendiz durante todo o contrato.'],
      },
    ],
    faq: [
      { q: 'Quantos jovens aprendizes minha empresa precisa contratar?', a: 'Entre 5% e 15% das funções que exigem formação profissional. Use a calculadora para uma estimativa e confirme o número exato com o CAMP e sua contabilidade.' },
      { q: 'Quais funções ficam fora do cálculo da cota?', a: 'Em geral, cargos de direção, gerência e de confiança, entre outras hipóteses previstas na legislação. A análise depende das funções da empresa.' },
      { q: 'O que acontece se a empresa não cumprir a cota?', a: 'A empresa pode ser autuada na fiscalização do trabalho e sofrer penalidades. Cumprir a cota evita multas e ainda forma novos talentos.' },
    ],
    relacionados: [['Contratar jovem aprendiz', '/contratar-jovem-aprendiz'], ['Benefícios para a empresa', '/beneficios-contratar-jovem-aprendiz'], ['Fale com o CAMP', '/contato']],
  },
  {
    slug: 'beneficios-contratar-jovem-aprendiz',
    publico: 'empresa',
    metaTitle: 'Benefícios de Contratar Jovem Aprendiz para a Empresa | CAMP',
    description: 'Veja os benefícios de contratar jovem aprendiz: FGTS de 2%, sem multa rescisória ao fim do contrato, cota legal cumprida e formação de talentos em Goiânia.',
    h1: 'Benefícios de contratar jovem aprendiz',
    lead: 'Contratar jovem aprendiz vai além de cumprir a lei: é uma forma de formar profissionais sob medida e de fortalecer a imagem da empresa na comunidade.',
    secoes: [
      {
        h: 'Vantagens para a empresa',
        ul: [
          'Cumprimento da cota legal de aprendizagem;',
          'FGTS de 2%, menor que os 8% dos contratos comuns;',
          'Contrato com prazo determinado, de até 2 anos, sem aviso prévio nem multa de 40% do FGTS ao término regular;',
          'Formação alinhada à realidade e à cultura da sua empresa;',
          'Possibilidade de efetivar quem se destaca;',
          'Responsabilidade social: um primeiro emprego transforma a vida de um jovem e de sua família.',
        ],
      },
      {
        h: 'O que a empresa precisa garantir',
        ul: ['Contrato por escrito e registro na Carteira de Trabalho;', 'Jornada reduzida compatível com a escola;', 'Atividades adequadas à formação e ambiente seguro;', 'Pagamento de salário mínimo-hora e demais direitos.'],
      },
      {
        h: 'Como o CAMP apoia você',
        p: ['O CAMP Goiânia ajuda na seleção, na formação teórica e no acompanhamento do aprendiz, para que a sua equipe foque no negócio. ' + NOTA],
      },
    ],
    faq: [
      { q: 'Contratar jovem aprendiz compensa financeiramente?', a: 'O contrato tem FGTS reduzido (2%) e não gera multa rescisória ao término regular. Além disso, a empresa forma mão de obra sob medida e cumpre a cota legal.' },
      { q: 'Posso efetivar o jovem aprendiz depois do contrato?', a: 'Sim. Ao final do contrato, a empresa pode contratá-lo por prazo indeterminado, a seu critério.' },
      { q: 'Preciso de uma instituição como o CAMP?', a: 'O aprendiz precisa estar em um programa de aprendizagem de uma entidade qualificada. O CAMP cuida dessa parte para a empresa.' },
    ],
    relacionados: [['Contratar jovem aprendiz', '/contratar-jovem-aprendiz'], ['Calculadora da cota', '/cota-jovem-aprendiz'], ['Fale com o CAMP', '/contato']],
  },
]

export const getTema = (slug: string) => TEMAS.find((t) => t.slug === slug)
