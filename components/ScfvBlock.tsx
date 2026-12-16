import Image from 'next/image'
import Link from 'next/link'
import { scfvStatus, whatsappLink, type SiteConfig } from '@/lib/site'

/** Bloco das inscrições do SCFV: mostra com clareza se as inscrições estão abertas ou encerradas. */
export default function ScfvBlock({ config, href, external = false, id, showMore = false }: { config: SiteConfig; href: string; external?: boolean; id?: string; showMore?: boolean }) {
  const st = scfvStatus(config)
  const aviso = whatsappLink(config.whatsappGeral, 'Olá! Quero ser avisado(a) quando abrirem as inscrições do Curso Gratuito (SCFV).')
  const restante = st.dias === null ? '' : st.dias === 0 ? 'Último dia!' : st.dias === 1 ? 'Falta 1 dia' : `Faltam ${st.dias} dias`
  return (
    <section className="sec scfvsec" id={id}>
      <div className="w">
        <div className={`scfv2 rv ${st.aberto ? 'is-open' : 'is-closed'}`}>
          <div className="s2-body">
            <p className={`s2-badge ${st.aberto ? 'on' : 'off'}`} role="status">
              <i aria-hidden="true" />
              {st.aberto ? 'Inscrições abertas' : 'Inscrições encerradas'}
              {st.aberto && st.dias !== null && st.dias <= 15 && <b>{restante}</b>}
            </p>
            <h2>Curso Gratuito de Inserção ao Mundo do Trabalho</h2>
            <p className="s2-sub">SCFV · Serviço de Convivência e Fortalecimento de Vínculos Paulo Henrique de Andrade</p>
            <p className="s2-txt">
              {st.aberto
                ? `As inscrições estão abertas${st.prazo ? ` até ${st.prazo}` : ''}, com inscrição online para os períodos matutino e vespertino.`
                : 'As inscrições deste período foram encerradas. Fale com a equipe para ser avisado(a) quando abrirem as próximas turmas.'}
            </p>
            <dl className="s2-facts">
              <div><dt>Idade</dt><dd>15 a 17 anos</dd></div>
              <div><dt>Escola</dt><dd>Ensino público</dd></div>
              <div><dt>Períodos</dt><dd>Matutino e vespertino</dd></div>
              <div><dt>{st.aberto ? 'Prazo' : 'Situação'}</dt><dd>{st.aberto ? st.prazo || 'Consulte o CAMP' : 'Encerradas'}</dd></div>
            </dl>
            <div className="acts">
              {st.aberto ? (
                external ? (
                  <a className="btn" href={href} target="_blank" rel="noopener noreferrer">Inscreva-se agora →</a>
                ) : (
                  <Link className="btn" href={href}>Inscreva-se agora →</Link>
                )
              ) : (
                <a className="btn" href={aviso} target="_blank" rel="noopener noreferrer">Quero ser avisado(a)</a>
              )}
              {showMore && <Link className="btn outline" href="/scfv">Saiba mais</Link>}
            </div>
          </div>
          <div className="s2-img">
            <Image src="/assets/scfv.jpg" alt="Adolescentes do curso gratuito do CAMP Goiânia" fill sizes="(max-width: 900px) 100vw, 40vw" />
          </div>
        </div>
      </div>
    </section>
  )
}
