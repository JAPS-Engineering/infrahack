import type { ReactNode } from 'react'
import estilos from './HojaInferior.module.css'

/** Hoja inferior en 390 sobre la mesa (último problema, faltantes). Solo se ve en móvil. */
export function HojaInferior({ children }: { children: ReactNode }) {
  return <div className={estilos.hoja}><span className={estilos.asa} aria-hidden="true" />{children}</div>
}
