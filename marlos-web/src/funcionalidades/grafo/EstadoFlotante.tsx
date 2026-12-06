import type { ReactNode } from 'react'
import estilos from './EstadoFlotante.module.css'

/** Chip de estado sobre la mesa: "6 leyendo, 2 terminaron, 4 en cola". */
export function EstadoFlotante({ children, etiqueta }: { children: ReactNode; etiqueta: string }) {
  return <div className={estilos.estado} role="status" aria-label={etiqueta}>{children}</div>
}
