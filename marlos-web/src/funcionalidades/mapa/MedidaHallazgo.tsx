import type { CSSProperties } from 'react'
import { clases } from '../../ui'
import type { Medida } from './hallazgos'
import estilos from './FichaHallazgoMapa.module.css'

/** Cifra medida frente a la exigida: pista de 8 px con el tramo medido y una marca `tinta` de 2 px en lo exigido. */
export function MedidaHallazgo({ m, midiendo }: { m: Medida; midiendo?: boolean }) {
  if (midiendo) return <p className={estilos.medida}><i className={estilos.tenue}>midiendo</i></p>
  return (
    <p className={estilos.medida}>
      <span className={clases(estilos.cifra, m.cumple ? estilos.bien : estilos.mal)}>{m.cifra}</span>
      <span>{m.referencia}</span>
      <span className={estilos.pista} aria-hidden="true" style={{ '--tramo': `${(m.tramo * 100).toFixed(1)}%`, '--marca': `${(m.marca * 100).toFixed(1)}%` } as CSSProperties}>
        <b className={m.cumple ? estilos.bien : undefined} /><em />
      </span>
    </p>
  )
}
