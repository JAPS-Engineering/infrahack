/* Capas de relaciones del grafo (DESIGN.md 4.4): qué verbos se ven en reposo. Grafo las guarda y la leyenda las alterna. */
import { createContext, useContext } from 'react'
import type { Verbo } from '../../api/tipos'

export interface ControlCapas { capas: ReadonlySet<Verbo>; alternar: (v: Verbo) => void }

export const ContextoCapas = createContext<ControlCapas | null>(null)

export const useCapas = (): ControlCapas | null => useContext(ContextoCapas)

export function alternarCapa(capas: ReadonlySet<Verbo>, v: Verbo): ReadonlySet<Verbo> {
  const s = new Set(capas)
  if (s.has(v)) s.delete(v)
  else s.add(v)
  return s
}
