import JsonLd from '@/components/JsonLd'
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo'
import CurriculoApp from './CurriculoApp'
import './curriculo.css'

export const metadata = pageMetadata({
  title: 'Criar Currículo Jovem Aprendiz Grátis | CAMP Goiânia',
  description: 'Crie seu currículo grátis em PDF para concorrer a vagas de jovem aprendiz em Goiânia. Ferramenta gratuita do CAMP Goiânia.',
  path: '/criar-curriculo',
})

export default function CriarCurriculo() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([['Início', '/inicio'], ['Criar currículo', '/criar-curriculo']])} />
      <CurriculoApp />
    </>
  )
}
