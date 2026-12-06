import type { CSSProperties } from 'react'
import estilos from './Pista.module.css'

/** Pista de progreso; el número siempre va escrito al lado (quien la usa lo pone). */
export function Pista({ avance, etiqueta }: { avance: number; etiqueta: string }) {
  const v = Math.round(Math.min(Math.max(avance, 0), 1) * 100)
  return (
    <span className={estilos.pista} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label={etiqueta}>
      <b style={{ '--avance': v / 100 } as CSSProperties} />
    </span>
  )
}
