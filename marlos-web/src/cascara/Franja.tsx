import type { ReactNode } from 'react'
import { clases } from '../ui'
import estilos from './Franja.module.css'

/** Franja bajo la barra superior: conexión perdida, reproducción, avisos. */
export function Franja({ tono = 'hundido', children }: { tono?: 'hundido' | 'faltante'; children: ReactNode }) {
  return <div className={clases(estilos.franja, estilos[tono])} role="status">{children}</div>
}
