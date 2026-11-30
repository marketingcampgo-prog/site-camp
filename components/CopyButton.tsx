'use client'

import { useState } from 'react'

export default function CopyButton({ text, label = 'Copiar chave Pix' }: { text: string; label?: string }) {
  const [done, setDone] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const x = document.createElement('textarea')
      x.value = text
      document.body.appendChild(x)
      x.select()
      document.execCommand('copy')
      x.remove()
    }
    setDone(true)
    setTimeout(() => setDone(false), 2200)
  }

  return (
    <button type="button" className="btn" data-track="pix" onClick={copy} aria-live="polite">
      {done ? 'Chave copiada ✓' : label}
    </button>
  )
}
