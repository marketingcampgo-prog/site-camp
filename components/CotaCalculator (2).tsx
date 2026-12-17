'use client'

import { useState } from 'react'

/** Estimativa da cota de aprendizagem: 5% a 15% (CLT, art. 429). Frações do mínimo contam como mais um aprendiz. */
export default function CotaCalculator({ whatsapp }: { whatsapp: string }) {
  const [n, setN] = useState('')
  const total = Math.max(0, Math.min(1_000_000, Math.floor(Number(n) || 0)))
  const min = total ? Math.ceil(total * 0.05) : 0
  const max = total ? Math.max(min, Math.floor(total * 0.15)) : 0
  const href = total
    ? `${whatsapp}${whatsapp.includes('?') ? '&' : '?'}text=${encodeURIComponent(`Olá! Tenho ${total} funcionários em funções que exigem formação profissional e quero contratar de ${min} a ${max} jovens aprendizes.`)}`
    : whatsapp

  return (
    <div className="calc rv">
      <h2>Calculadora da cota de aprendizes</h2>
      <label htmlFor="cota-n">Quantos funcionários têm funções que exigem formação profissional?</label>
      <input id="cota-n" type="number" inputMode="numeric" min={0} max={1000000} placeholder="Ex.: 120" value={n} onChange={(e) => setN(e.target.value)} />
      <div className="calc-out" aria-live="polite">
        {total ? (
          <>
            <div><b>{min}</b><span>mínimo (5%)</span></div>
            <div><b>{max}</b><span>máximo (15%)</span></div>
          </>
        ) : (
          <p>Digite o número de funcionários para ver a estimativa.</p>
        )}
      </div>
      <p className="note">Estimativa. Cargos de direção, gerência e de confiança, entre outros previstos em lei, ficam fora da base de cálculo.</p>
      <a className="btn" href={href} target="_blank" rel="noopener noreferrer">Quero contratar com o CAMP</a>
    </div>
  )
}
