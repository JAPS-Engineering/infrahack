/* Disposición en racimos (DESIGN.md 4.1 y 4.4). Los capítulos van en un anillo ordenado por número, empezando arriba y
   en el sentido del reloj. Hacia adentro de cada capítulo, sus documentos en un girasol compacto y, al lado, sus
   faltantes en otro más chico; las partes de un capítulo agrupado son satélites pegados a su centro. Cada nodo tiene un
   ancla fija; la simulación solo los acomoda con una colisión dentro del racimo, sin carga ni tirones de aristas. */
import type { NodoGrafo } from './modelo'

const SEP = 6
/** Elipse del anillo: más angosto y más alto que un círculo del mismo largo (las etiquetas van a los costados). */
const ALTO = 1.2
const ORO = Math.PI * (3 - Math.sqrt(5))

export interface Racimo {
  clave: number
  centro: NodoGrafo | null
  partes: NodoGrafo[]
  docs: NodoGrafo[]
  faltantes: NodoGrafo[]
}

/** Racimos ordenados por capítulo; los documentos sin capítulo cierran el anillo. */
export function armarRacimos(nodos: NodoGrafo[]): Racimo[] {
  const m = new Map<number, Racimo>()
  for (const n of nodos) {
    const r = m.get(n.racimo) ?? { clave: n.racimo, centro: null, partes: [], docs: [], faltantes: [] }
    m.set(n.racimo, r)
    if (n.papel === 'centro' && !r.centro) r.centro = n
    else if (n.papel === 'parte') r.partes.push(n)
    else if (n.papel === 'faltante') r.faltantes.push(n)
    else r.docs.push(n)
  }
  return [...m.values()].sort((a, b) => (a.clave < 0 ? 1 : 0) - (b.clave < 0 ? 1 : 0) || a.clave - b.clave)
}

const ordenDoc = (a: NodoGrafo, b: NodoGrafo) => b.r - a.r || (a.anexo ?? a.id).localeCompare(b.anexo ?? b.id, 'es', { numeric: true })

/** Girasol: el más grande al medio y los demás en espiral áurea; devuelve posiciones relativas y radio del disco. */
export function girasol(items: NodoGrafo[]): { pos: Map<string, { x: number; y: number }>; radio: number } {
  const pos = new Map<string, { x: number; y: number }>()
  if (!items.length) return { pos, radio: 0 }
  const lista = [...items].sort(ordenDoc)
  const celda = lista.reduce((s, n) => s + 2 * n.r + SEP, 0) / lista.length
  const c = celda * 0.56
  const primero = lista[0]!.r
  let radio = 0
  lista.forEach((n, i) => {
    const d = i === 0 ? 0 : c * Math.sqrt(i + 0.5) + Math.max(primero - celda / 2, 0)
    const a = i * ORO
    pos.set(n.id, { x: Math.cos(a) * d, y: Math.sin(a) * d })
    radio = Math.max(radio, d + n.r)
  })
  const area = Math.sqrt(lista.reduce((s, n) => s + (2 * n.r + SEP) ** 2, 0) / Math.PI) * 1.05
  return { pos, radio: Math.max(radio, area) }
}

interface Medidas { racimo: Racimo; rc: number; docs: ReturnType<typeof girasol>; falt: ReturnType<typeof girasol>; ancho: number; d: number }

function medir(r: Racimo): Medidas {
  const maxParte = Math.max(0, ...r.partes.map((p) => p.r))
  const rc = r.centro ? r.centro.r + (r.partes.length ? 2 * maxParte + 5 : 0) : 0
  const docs = girasol(r.docs), falt = girasol(r.faltantes)
  const ancho = 2 * docs.radio + 2 * falt.radio + (docs.radio && falt.radio ? 3 * SEP : 0)
  const alcance = Math.max(docs.radio, falt.radio)
  const d = alcance ? (r.centro ? rc + 18 + alcance : alcance) : 0
  return { racimo: r, rc, docs, falt, ancho, d }
}

/** Ángulo que ocupa un racimo en el anillo de radio R. */
function anguloRacimo(m: Medidas, R: number): number {
  const D = Math.max(R - m.d, 1)
  const cuerpo = m.ancho ? 2 * Math.asin(Math.min(1, (m.ancho / 2 + 3 * SEP) / D)) : 0
  const cabeza = m.rc ? 2 * Math.asin(Math.min(1, (m.rc + 22) / Math.max(R, 1))) : 0
  return Math.max(cuerpo, cabeza, 0.12)
}

/** Radio del anillo: el menor que deja a todos los racimos sin pisarse y sin cruzar el centro. */
export function radioAnillo(medidas: Medidas[]): number {
  if (medidas.length <= 1) return medidas[0]?.d ?? 0
  let R = Math.max(120, ...medidas.map((m) => m.d + Math.max(m.docs.radio, m.falt.radio) + 14))
  for (let i = 0; i < 300; i++) {
    const total = medidas.reduce((s, m) => s + anguloRacimo(m, R), 0)
    if (total <= Math.PI * 2 * 0.94) break
    R *= 1.04
  }
  return R
}

export interface FaltantesRacimo { clave: number; ids: string[] }

/** Ancla cada nodo y devuelve los grupos de faltantes (para su rótulo "Faltan N"). */
export function asignarAnclas(nodos: NodoGrafo[]): FaltantesRacimo[] {
  const medidas = armarRacimos(nodos).map(medir)
  const R = radioAnillo(medidas)
  const minimo = Math.max(0, ...medidas.map((m) => m.d + Math.max(m.docs.radio, m.falt.radio) + 14))
  const angulos = medidas.map((m) => anguloRacimo(m, R))
  const holgura = medidas.length > 1 ? Math.max(0, (Math.PI * 2 - angulos.reduce((s, a) => s + a, 0)) / medidas.length) : 0
  let acumulado = -Math.PI / 2 - ((angulos[0] ?? 0) + holgura) / 2
  const grupos: FaltantesRacimo[] = []
  medidas.forEach((m, i) => {
    const tramo = angulos[i]! + holgura
    const th = acumulado + tramo / 2
    acumulado += tramo
    const ux = Math.cos(th), uy = Math.sin(th), tx = -uy, ty = ux
    // el anillo es una elipse vertical: los capítulos de los costados llevan su etiqueta al lado y necesitan aire arriba
    // y abajo; más angosto deja más zoom con las etiquetas dentro del lienzo
    const Rx = Math.max(R / ALTO, minimo), Ry = R * ALTO
    const hx = ux * Rx, hy = uy * Ry
    const { centro, partes } = m.racimo
    if (centro) { centro.anclaX = hx; centro.anclaY = hy }
    if (centro && partes.length) {
      const pasos = partes.map((p) => (2 * p.r + 4) / (centro.r + p.r + 3))
      const total = pasos.reduce((s, a) => s + a, 0)
      let a = th - total / 2
      partes.forEach((p, j) => {
        const ang = a + pasos[j]! / 2
        a += pasos[j]!
        const dist = centro.r + p.r + 3
        p.anclaX = hx + Math.cos(ang) * dist; p.anclaY = hy + Math.sin(ang) * dist
      })
    } else for (const p of partes) { p.anclaX = hx; p.anclaY = hy }
    const cx = hx - ux * m.d, cy = hy - uy * m.d
    const ambos = m.docs.radio && m.falt.radio
    const oDocs = ambos ? -m.ancho / 2 + m.docs.radio : 0
    const oFalt = ambos ? m.ancho / 2 - m.falt.radio : 0
    for (const n of m.racimo.docs) {
      const p = m.docs.pos.get(n.id)!
      n.anclaX = cx + tx * oDocs + p.x; n.anclaY = cy + ty * oDocs + p.y
    }
    for (const n of m.racimo.faltantes) {
      const p = m.falt.pos.get(n.id)!
      n.anclaX = cx + tx * oFalt + p.x; n.anclaY = cy + ty * oFalt + p.y
    }
    if (m.racimo.faltantes.length) grupos.push({ clave: m.racimo.clave, ids: m.racimo.faltantes.map((n) => n.id) })
  })
  return grupos
}

interface Fuerza { (alpha: number): void; initialize: (nodos: NodoGrafo[]) => void }

const RIGIDEZ: Record<NodoGrafo['papel'], number> = { centro: 0.5, parte: 0.6, doc: 0.1, faltante: 0.12 }

export function fuerzaAncla(): Fuerza {
  let nodos: NodoGrafo[] = []
  const f = ((alpha: number) => {
    for (const n of nodos) {
      if (n.x == null || n.y == null) continue
      const k = RIGIDEZ[n.papel]
      n.vx = (n.vx ?? 0) + (n.anclaX - n.x) * k * alpha
      n.vy = (n.vy ?? 0) + (n.anclaY - n.y) * k * alpha
    }
  }) as Fuerza
  f.initialize = (ns) => { nodos = ns }
  return f
}

/** Colisión dentro de cada racimo: los documentos no se tapan entre sí; los racimos ya vienen separados por el anillo. */
export function fuerzaColision(sep = 3): Fuerza {
  let grupos: NodoGrafo[][] = []
  const f = ((_alpha: number) => {
    for (const g of grupos) {
      for (let i = 0; i < g.length; i++) {
        const a = g[i]!
        for (let j = i + 1; j < g.length; j++) {
          const b = g[j]!
          const dx = (b.x ?? 0) + (b.vx ?? 0) - (a.x ?? 0) - (a.vx ?? 0)
          const dy = (b.y ?? 0) + (b.vy ?? 0) - (a.y ?? 0) - (a.vy ?? 0)
          const d = Math.hypot(dx, dy) || 0.01
          const min = a.r + b.r + sep
          if (d >= min) continue
          const empuje = ((min - d) / d) * 0.5 * 0.7
          const fa = a.papel === 'centro' || a.papel === 'parte' ? 0.15 : 1
          const fb = b.papel === 'centro' || b.papel === 'parte' ? 0.15 : 1
          a.vx = (a.vx ?? 0) - dx * empuje * fa; a.vy = (a.vy ?? 0) - dy * empuje * fa
          b.vx = (b.vx ?? 0) + dx * empuje * fb; b.vy = (b.vy ?? 0) + dy * empuje * fb
        }
      }
    }
  }) as Fuerza
  f.initialize = (ns) => {
    const m = new Map<number, NodoGrafo[]>()
    for (const n of ns) m.set(n.racimo, [...(m.get(n.racimo) ?? []), n])
    grupos = [...m.values()]
  }
  return f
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
