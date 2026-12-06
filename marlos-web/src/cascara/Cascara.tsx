import type { ReactNode } from 'react'
import { clases } from '../ui'
import estilos from './Cascara.module.css'

export type VistaMovil = 'izq' | 'centro' | 'der' | 'apilado'

interface Props {
  barra: ReactNode
  franja?: ReactNode
  izquierda: ReactNode
  centro: ReactNode
  derecha?: ReactNode
  /** Qué columna se ve en 390. */
  movil: VistaMovil
  pestanasMovil?: ReactNode
  centroCuadricula?: boolean
  etiquetaIzq?: string
  etiquetaDer?: string
}

/** Armazón de tres columnas: 296, flexible y 404. En 390 una sola columna y, desde la Revisión, pestañas abajo. */
export function Cascara(p: Props) {
  return (
    <div className={clases(estilos.app, p.pestanasMovil != null && estilos.conPestanas)}>
      {p.barra}
      <div className={estilos.franja}>{p.franja}</div>
      <div className={clases(estilos.cuerpo, !p.derecha && estilos.sinDerecha)} data-movil={p.movil}>
        <aside className={estilos.izq} aria-label={p.etiquetaIzq ?? 'Proyecto'}>{p.izquierda}</aside>
        <main className={clases(estilos.centro, p.centroCuadricula !== false && estilos.cuadricula)} id="contenido" tabIndex={-1}>{p.centro}</main>
        {p.derecha && <aside className={estilos.der} aria-label={p.etiquetaDer ?? 'Detalle'}>{p.derecha}</aside>}
      </div>
      {p.pestanasMovil}
    </div>
  )
}
