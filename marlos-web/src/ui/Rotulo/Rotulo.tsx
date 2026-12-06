import type { ReactNode } from 'react'
import estilos from './Rotulo.module.css'

/** Rótulo en versalitas de 12 px; `extra` va a la derecha ("2 de 12 listos"). */
export function Rotulo({ children, extra, nivel = 'h2', id }: { children: ReactNode; extra?: ReactNode; nivel?: 'h2' | 'h3' | 'span'; id?: string }) {
  const Etiqueta = nivel
  return (
    <div className={estilos.fila}>
      <Etiqueta className={estilos.rotulo} id={id}>{children}</Etiqueta>
      {extra != null && <span className={estilos.extra}>{extra}</span>}
    </div>
  )
}
