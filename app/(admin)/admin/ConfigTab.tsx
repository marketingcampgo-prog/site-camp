'use client'

import type { SiteConfig } from '@/lib/site'

export default function ConfigTab({ config, setConfig }: { config: SiteConfig; setConfig: (c: SiteConfig) => void }) {
  const field = (key: keyof SiteConfig, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <div>
      <label htmlFor={`c-${key}`}>{label}</label>
      <input id={`c-${key}`} type="text" value={config[key]} onChange={(e) => setConfig({ ...config, [key]: e.target.value })} {...props} />
      {hint && <small>{hint}</small>}
    </div>
  )
  return (
    <section>
      <div className="box">
        <h2>Inscrições do SCFV</h2>
        <p className="hint">Aparece na home, na página do SCFV e no botão “Inscrições Abertas”.</p>
        <div className="row">
          {field('prazoInscricao', 'Prazo das inscrições', { placeholder: 'Ex.: 31/03/2027' })}
          {field('inscricaoUrl', 'Link do formulário online (opcional)', { type: 'url', placeholder: 'https://...' }, 'Se vazio, o botão abre o WhatsApp geral.')}
        </div>
      </div>
      <div className="box">
        <h2>Redes sociais</h2>
        <p className="hint">Deixe em branco para esconder o ícone.</p>
        <div className="row">
          {field('instagram', 'Instagram', { type: 'url', placeholder: 'https://www.instagram.com/...' })}
          {field('facebook', 'Facebook', { type: 'url', placeholder: 'https://www.facebook.com/...' })}
        </div>
      </div>
      <div className="box">
        <h2>Contatos</h2>
        <p className="hint">WhatsApp somente com números: 55 + DDD + número.</p>
        <div className="row">
          {field('whatsappVendas', 'WhatsApp de vendas (Contrate um Aprendiz)', { placeholder: '5562999999999' })}
          {field('whatsappGeral', 'WhatsApp geral (contato e inscrições)', { placeholder: '5562999999999' })}
          {field('telefone', 'Telefone exibido no site', { placeholder: '(62) 3225-2331' })}
        </div>
      </div>
    </section>
  )
}
