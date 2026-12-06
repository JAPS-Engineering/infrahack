/* Nodos y aristas tal como los dibuja la escena (los mismos objetos que mueve force-graph). */
import type { NodoApi, Verbo } from '../../api/tipos'

/** Papel del nodo en su racimo (DESIGN.md 4.4): centro del capítulo, parte satélite, documento, faltante. */
export type Papel = 'centro' | 'parte' | 'doc' | 'faltante'

export interface NodoGrafo extends NodoApi {
  nombre: string
  r: number
  x?: number; y?: number; vx?: number; vy?: number; fx?: number; fy?: number
  anclaX: number; anclaY: number
  nace: number | null
  /** Capítulo cuyo racimo integra (-1: sin capítulo). */
  racimo: number
  papel: Papel
  /** Nodo de capítulo que agrupa sus partes: no es un documento, no abre el lector. */
  virtual?: boolean
  /** Ids de las partes de un capítulo agrupado (solo en el nodo virtual). */
  partes?: string[]
  /** Rótulo dentro del satélite de una parte: "A", "B1". */
  sigla?: string
}

export interface EnlaceGrafo {
  source: string | NodoGrafo
  target: string | NodoGrafo
  verbo: Verbo
  /** Motivo de la primera relación; `motivos` guarda todas las que se fundieron en esta arista. */
  motivo: string
  motivos: string[]
  /** Relaciones del mismo verbo entre los mismos documentos, fundidas en una sola arista. */
  cuenta: number
  clave: string
  nace: number | null
  orden: number
  /** Arista de estructura que une una parte con su capítulo agrupado (no viene del backend). */
  sintetica?: boolean
}

export const nodoDe = (x: string | NodoGrafo): NodoGrafo | null => (typeof x === 'string' ? null : x)
export const idDe = (x: string | NodoGrafo): string => (typeof x === 'string' ? x : x.id)

/** Tamaños de DESIGN.md 4.1 y 4.4 (en unidades del grafo). */
export function radioNodo(n: Pick<NodoApi, 'tipo' | 'paginas' | 'faltante' | 'portada'>): number {
  const raiz = Math.sqrt(Math.max(n.paginas, 1))
  if (n.faltante) return 6
  if (n.tipo === 'capitulo') return 9 + 1.5 * raiz
  if (n.tipo === 'anexo') return n.portada ? 7 : 6 + raiz
  if (n.tipo === 'apendice') return 5 + 0.7 * raiz
  return 4.5
}

/** Satélite de una parte de capítulo: más chico que el centro, crece poco con las páginas. */
export const radioParte = (paginas: number) => 6 + 0.4 * Math.sqrt(Math.max(paginas, 1))
/** Centro de un capítulo agrupado: como un capítulo de su parte más larga, con tope. */
export const radioCentro = (maxPaginas: number) => Math.min(9 + 1.5 * Math.sqrt(Math.max(maxPaginas, 1)), 30)

export type FormaNodo = 'centro' | 'parte' | 'capitulo' | 'anexo' | 'portada' | 'apendice' | 'faltante' | 'suelto'
export function formaNodo(n: Pick<NodoGrafo, 'tipo' | 'faltante' | 'portada'> & Partial<Pick<NodoGrafo, 'papel' | 'virtual'>>): FormaNodo {
  if (n.faltante) return 'faltante'
  if (n.virtual) return 'centro'
  if (n.papel === 'parte') return 'parte'
  if (n.tipo === 'capitulo') return 'capitulo'
  if (n.tipo === 'anexo') return n.portada ? 'portada' : 'anexo'
  if (n.tipo === 'apendice') return 'apendice'
  return 'suelto'
}

/** Piso en pantalla (px) del radio de capítulos, centros y partes: con el grafo alejado su número sigue legible. */
export const PISO_RADIO = 9
/** Piso en pantalla (px) del número o la sigla dentro del círculo. */
export const PISO_NUMERO = 10

/** Radio con que se dibuja el nodo con zoom `k`: capítulos, centros y partes no bajan de PISO_RADIO px en pantalla. */
export function radioDibujado(n: Pick<NodoGrafo, 'r' | 'tipo' | 'faltante' | 'portada'> & Partial<Pick<NodoGrafo, 'papel' | 'virtual'>>, k: number): number {
  const f = formaNodo(n)
  return f === 'capitulo' || f === 'centro' || f === 'parte' ? Math.max(n.r, PISO_RADIO / k) : n.r
}

/** Tamaño (unidades del grafo) del número o la sigla dentro de un círculo de radio `r`: nunca menos de PISO_NUMERO px. */
export const fuenteNumero = (r: number, k: number) => Math.max(PISO_NUMERO / k, r * 0.72)
