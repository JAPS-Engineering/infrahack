/* Nodos y aristas tal como los dibuja la escena (los mismos objetos que mueve force-graph). */
import type { NodoApi, Verbo } from '../../api/tipos'

export interface NodoGrafo extends NodoApi {
  nombre: string
  r: number
  x?: number; y?: number; vx?: number; vy?: number; fx?: number; fy?: number
  anclaX: number; anclaY: number
  nace: number | null
}

export interface EnlaceGrafo {
  source: string | NodoGrafo
  target: string | NodoGrafo
  verbo: Verbo
  motivo: string
  nace: number | null
  orden: number
}

export const nodoDe = (x: string | NodoGrafo): NodoGrafo | null => (typeof x === 'string' ? null : x)
export const idDe = (x: string | NodoGrafo): string => (typeof x === 'string' ? x : x.id)

/** Tamaños de DESIGN.md 4.1 (en unidades del grafo). */
export function radioNodo(n: Pick<NodoApi, 'tipo' | 'paginas' | 'faltante' | 'portada'>): number {
  const raiz = Math.sqrt(Math.max(n.paginas, 1))
  if (n.faltante) return 8
  if (n.tipo === 'capitulo') return 9 + 1.5 * raiz
  if (n.tipo === 'anexo') return n.portada ? 7 : 6 + raiz
  if (n.tipo === 'apendice') return 5 + 0.7 * raiz
  return 4.5
}

export type FormaNodo = 'capitulo' | 'anexo' | 'portada' | 'apendice' | 'faltante' | 'suelto'
export function formaNodo(n: Pick<NodoApi, 'tipo' | 'faltante' | 'portada'>): FormaNodo {
  if (n.faltante) return 'faltante'
  if (n.tipo === 'capitulo') return 'capitulo'
  if (n.tipo === 'anexo') return n.portada ? 'portada' : 'anexo'
  if (n.tipo === 'apendice') return 'apendice'
  return 'suelto'
}
