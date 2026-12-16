import { getPublicSite } from '@/lib/db'
import { getPosts } from '@/lib/posts'
import { ADDRESS, CNPJ, SITE_NAME, SITE_URL, yearsOfHistory } from '@/lib/site'

export const revalidate = 300

/** /llms.txt — resumo em Markdown do site para assistentes e buscadores de IA (padrão llmstxt.org). */
export async function GET() {
  if (process.env.SITE_NOINDEX === '1') return new Response('', { status: 404 })
  const [{ config, vagas }, posts] = await Promise.all([getPublicSite(), getPosts(12).catch(() => [])])
  const u = (p: string) => `${SITE_URL}${p}`
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> Organização sem fins lucrativos de Goiânia (GO) com ${yearsOfHistory()} anos de história. Prepara jovens para o primeiro emprego como jovem aprendiz e ajuda empresas a contratar jovem aprendiz conforme a Lei da Aprendizagem (Lei nº 10.097/2000). Gratuito para os jovens.`,
    '',
    `- Nome completo: Círculo de Apoio à Aprendizagem Profissional de Goiânia (CNPJ ${CNPJ})`,
    `- Endereço: ${ADDRESS.street} - ${ADDRESS.neighborhood}, ${ADDRESS.city}/${ADDRESS.state}, CEP ${ADDRESS.zip}`,
    `- Telefone/WhatsApp: +${config.whatsappGeral}`,
    `- Idioma: português do Brasil`,
    '',
    '## Para jovens (como se tornar jovem aprendiz)',
    `- [Jovem Aprendiz: como funciona](${u('/jovem-aprendiz')}): requisitos, etapas e passo a passo`,
    `- [Vagas de jovem aprendiz em Goiânia](${u('/vagas-jovem-aprendiz')}): vagas abertas hoje (${vagas.length} no momento)`,
    `- [Criar currículo grátis](${u('/criar-curriculo')})`,
    `- [Documentos para jovem aprendiz](${u('/documentos-jovem-aprendiz')})`,
    `- [Salário e direitos do jovem aprendiz](${u('/salario-e-direitos-jovem-aprendiz')})`,
    '',
    '## Para empresas (contratar jovem aprendiz)',
    `- [Contratar jovem aprendiz](${u('/contratar-jovem-aprendiz')}): como contratar, passo a passo e formulário`,
    `- [Cota de jovem aprendiz](${u('/cota-jovem-aprendiz')}): quantos aprendizes a empresa deve ter`,
    `- [Benefícios de contratar jovem aprendiz](${u('/beneficios-contratar-jovem-aprendiz')})`,
    '',
    '## Instituição',
    `- [História](${u('/historia')}) · [SCFV e curso gratuito](${u('/scfv')}) · [Melhor idade](${u('/melhor-idade')}) · [Transparência](${u('/transparencia')}) · [Doe](${u('/doe')}) · [Contato](${u('/contato')}) · [Privacidade](${u('/privacidade')})`,
  ]
  if (posts.length) {
    lines.push('', '## Blog', ...posts.map((p) => `- [${p.titulo}](${u(`/blog/${p.slug}`)}): ${p.resumo}`))
  }
  lines.push('', '## Optional', `- [Mapa do site](${u('/sitemap.xml')})`, '')
  return new Response(lines.join('\n'), { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300' } })
}
