import type { ReactNode } from 'react'
import { clases } from '../clases'
import estilos from './Muestra.module.css'

/** Rótulo de honestidad con borde punteado: lo que es ilustrativo o simulado se dice siempre (DESIGN.md 12). */
export function Muestra({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={clases(estilos.muestra, className)}>{children}</p>
}
