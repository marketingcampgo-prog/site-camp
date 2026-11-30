import Link from 'next/link'
import type { SiteConfig } from '@/lib/site'
import { ADDRESS, CNPJ, FOUNDED, MAPS_URL, telLink, whatsappLink, yearsOfHistory } from '@/lib/site'
import { IconMail, IconPhone, IconPin, IconWhatsapp } from './icons'
import Social from './Social'
import BackToTop from './BackToTop'

export default function Footer({ config }: { config: SiteConfig }) {
  const year = new Date().getFullYear()
  return (
    <footer className="foot no-print">
      <div className="w">
        <div className="fcta">
          <div>
            <h2>Quer ser ou contratar um jovem aprendiz?</h2>
            <p>Fale com o CAMP Goiânia. Orientamos jovens e empresas em cada etapa.</p>
          </div>
          <div className="acts">
            <Link className="btn nb-fill" href="/jovem-aprendiz">Quero ser jovem aprendiz</Link>
            <Link className="btn nb-line" href="/contratar-jovem-aprendiz">Quero contratar</Link>
          </div>
        </div>

        <div className="fg">
          <div>
            <span className="mlogo flogo" role="img" aria-label="CAMP Goiânia - Círculo de Apoio à Aprendizagem Profissional" />
            <p>
              Círculo de Apoio à Aprendizagem Profissional de Goiânia. Há {yearsOfHistory()} anos preparando jovens para o
              primeiro emprego e transformando vidas em Goiânia.
            </p>
            <Social config={config} whatsapp />
          </div>

          <nav aria-label="Para jovens">
            <h3>Para jovens</h3>
            <Link href="/jovem-aprendiz">Como ser jovem aprendiz</Link>
            <Link href="/vagas-jovem-aprendiz">Vagas de jovem aprendiz</Link>
            <Link href="/documentos-jovem-aprendiz">Documentos necessários</Link>
            <Link href="/salario-e-direitos-jovem-aprendiz">Salário e direitos</Link>
            <Link href="/criar-curriculo">Criar currículo grátis</Link>
            <Link href="/scfv">Curso gratuito (SCFV)</Link>
          </nav>

          <nav aria-label="Para empresas e institucional">
            <h3>Para empresas</h3>
            <Link href="/contratar-jovem-aprendiz">Contratar jovem aprendiz</Link>
            <Link href="/cota-jovem-aprendiz">Calculadora da cota</Link>
            <Link href="/beneficios-contratar-jovem-aprendiz">Benefícios para empresas</Link>
            <Link href="/contato#parceria">Seja parceiro</Link>
            <Link href="/historia">Quem somos</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/melhor-idade">Melhor Idade</Link>
          </nav>

          <div>
            <h3>Contato</h3>
            <address>
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="fi">
                <IconPin /> <span>{ADDRESS.street}<br />{ADDRESS.neighborhood}, {ADDRESS.city}, {ADDRESS.state}, {ADDRESS.zip}</span>
              </a>
            </address>
            <a className="fi" href={telLink(config.telefone)}><IconPhone /> <span>{config.telefone}</span></a>
            <a className="fi" href={whatsappLink(config.whatsappGeral, 'Olá! Gostaria de falar com o CAMP Goiânia.')} target="_blank" rel="noopener noreferrer">
              <IconWhatsapp /> <span>WhatsApp</span>
            </a>
            <Link className="fi" href="/contato"><IconMail /> <span>Fale conosco</span></Link>
            <Link className="fi" href="/doe">Doe via Pix</Link>
            {config.googlePerfil && <a className="fi" href={config.googlePerfil} target="_blank" rel="noopener noreferrer">Avalie o CAMP no Google</a>}
          </div>
        </div>

        <div className="fb">
          <span>© {year} CAMP Goiânia · CNPJ {CNPJ}</span>
          <span><Link href="/transparencia">Transparência</Link> · <Link href="/privacidade">Privacidade</Link> · Desde {FOUNDED.year}</span>
        </div>
      </div>
      <BackToTop />
    </footer>
  )
}
