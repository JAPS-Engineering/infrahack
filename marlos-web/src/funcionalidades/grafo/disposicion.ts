/* Disposición: fuerza de force-graph más una atracción suave de cada nodo al ancla de su capítulo, y de cada faltante a
   un arco alrededor de su capítulo (DESIGN.md 4.1). Las aristas hacia faltantes no los mueven. */
import type { EnlaceGrafo, NodoGrafo } from './modelo'
import { idDe } from './modelo'

const RADIO_ANILLO = 300

/** Anclas de capítulo en un anillo ordenado por número; el capítulo más conectado va al centro. */
export function anclasCapitulos(capitulos: number[], grado: Map<number, number>): Map<number, { x: number; y: number }> {
  const orden = [...new Set(capitulos)].sort((a, b) => a - b)
  const centro = [...orden].sort((a, b) => (grado.get(b) ?? 0) - (grado.get(a) ?? 0))[0]
  const anillo = orden.filter((c) => c !== centro)
  const anclas = new Map<number, { x: number; y: number }>()
  if (centro != null) anclas.set(centro, { x: 0, y: 0 })
  anillo.forEach((c, i) => {
    const a = -Math.PI * 0.62 + (i / Math.max(anillo.length, 1)) * Math.PI * 2
    anclas.set(c, { x: Math.cos(a) * RADIO_ANILLO * 1.05, y: Math.sin(a) * RADIO_ANILLO })
  })
  return anclas
}

/** Ancla de cada nodo: capítulos en su lugar; anexos y sueltos afuera de su capítulo; faltantes en arco. */
export function asignarAnclas(nodos: NodoGrafo[], enlaces: EnlaceGrafo[]): void {
  const grado = new Map<number, number>()
  const porId = new Map(nodos.map((n) => [n.id, n]))
  for (const e of enlaces) {
    for (const lado of [idDe(e.source), idDe(e.target)]) {
      const c = porId.get(lado)?.capitulo
      if (c != null) grado.set(c, (grado.get(c) ?? 0) + 1)
    }
  }
  const caps = nodos.map((n) => n.capitulo).filter((c): c is number => c != null)
  const anclas = anclasCapitulos(caps, grado)
  const faltantesPorCap = new Map<number, NodoGrafo[]>()
  for (const n of nodos) {
    const a = (n.capitulo != null && anclas.get(n.capitulo)) || { x: 0, y: 0 }
    const largo = Math.hypot(a.x, a.y) || 1
    const ux = a.x / largo, uy = a.y / largo
    if (n.tipo === 'capitulo' && !n.faltante) { n.anclaX = a.x; n.anclaY = a.y; continue }
    if (n.faltante) {
      const lista = faltantesPorCap.get(n.capitulo ?? -1) ?? []
      lista.push(n)
      faltantesPorCap.set(n.capitulo ?? -1, lista)
      continue
    }
    const sale = largo < 1 ? 0 : 110
    n.anclaX = a.x + (largo < 1 ? 0 : ux * sale)
    n.anclaY = a.y + (largo < 1 ? 120 : uy * sale)
  }
  for (const [cap, lista] of faltantesPorCap) {
    const a = anclas.get(cap) ?? { x: 0, y: 0 }
    const base = Math.atan2(a.y, a.x) || Math.PI / 2
    lista.sort((x, y) => (x.anexo ?? '').localeCompare(y.anexo ?? '', 'es', { numeric: true }))
    lista.forEach((n, i) => {
      const ang = base + (i - (lista.length - 1) / 2) * 0.32
      n.anclaX = a.x + Math.cos(ang) * 175
      n.anclaY = a.y + Math.sin(ang) * 175
    })
  }
}

interface FuerzaAncla { (alpha: number): void; initialize: (nodos: NodoGrafo[]) => void }

export function fuerzaAncla(): FuerzaAncla {
  let nodos: NodoGrafo[] = []
  const f = ((alpha: number) => {
    for (const n of nodos) {
      if (n.x == null || n.y == null) continue
      const k = n.faltante ? 0.22 : n.tipo === 'capitulo' ? 0.16 : 0.05
      n.vx = (n.vx ?? 0) + (n.anclaX - n.x) * k * alpha
      n.vy = (n.vy ?? 0) + (n.anclaY - n.y) * k * alpha
    }
  }) as FuerzaAncla
  f.initialize = (ns) => { nodos = ns }
  return f
}

export function distanciaEnlace(e: EnlaceGrafo): number {
  const t = typeof e.target === 'string' ? null : e.target
  if (e.verbo === 'parte_de') return (t?.r ?? 10) + 34
  if (e.verbo === 'pas') return 110
  if (e.verbo === 'trata_tema') return 180
  return 150
}

export function fuerzaEnlace(e: EnlaceGrafo): number {
  const t = typeof e.target === 'string' ? null : e.target
  if (t?.faltante) return 0
  if (e.verbo === 'parte_de') return 0.5
  if (e.verbo === 'pas') return 0.04
  if (e.verbo === 'trata_tema') return 0.005
  return 0.02
}

/** Posiciones guardadas por proyecto: el grafo no se reordena al pasar de una pantalla a otra. */
const memoria = new Map<string, Map<string, { x: number; y: number }>>()

export function recordarPosiciones(proyecto: string, nodos: NodoGrafo[]): void {
  const m = new Map<string, { x: number; y: number }>()
  for (const n of nodos) if (n.x != null && n.y != null) m.set(n.id, { x: n.x, y: n.y })
  if (m.size) memoria.set(proyecto, m)
}

export function posicionRecordada(proyecto: string, id: string): { x: number; y: number } | undefined {
  return memoria.get(proyecto)?.get(id)
}
