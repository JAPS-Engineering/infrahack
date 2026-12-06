/* Geometría derivada del mapa (DESIGN.md 12.2; referencia: bocetos/mapa-argos.js). Puro: sin DOM. Metros en
   proyección local, con y invertida como en data.js de Argos. */
import type { GeometriaArgos, Poligono, Punto } from '../../api/tiposArgos'

export type Caja = [number, number, number, number]

export const ruta = (pts: Punto[]) => (pts.length ? 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') : '')
export const rutaPoligono = (poly: Poligono) => poly.map((r) => ruta(r) + 'Z').join('')

export function cajaDe(pts: Punto[], pad: number): Caja {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  return [x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad]
}

/** Ajusta la caja a la proporción del contenedor y la corre (fracción del encuadre) para no quedar bajo el cajetín. */
export function ajustarCaja(c: Caja, proporcion: number, desplazar: [number, number] = [0, 0]): Caja {
  let [x, y, w, h] = c
  if (w / h < proporcion) { const nw = h * proporcion; x -= (nw - w) / 2; w = nw } else { const nh = w / proporcion; y -= (nh - h) / 2; h = nh }
  return [x + w * desplazar[0], y + h * desplazar[1], w, h]
}

export const interpolarCaja = (a: Caja, b: Caja, s: number): Caja => [0, 1, 2, 3].map((i) => a[i]! + (b[i]! - a[i]!) * s) as Caja

export const interpolarEje = (a: Punto[], b: Punto[], w: number): Punto[] =>
  a.map((p, i) => { const q = b[i] ?? p; return [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w] })

export interface Derivada {
  /** Índices del tramo que la propuesta mueve (247 m). */
  i0: number
  i1: number
  tramo0: Punto[]
  tramo1: Punto[]
  /** Cota de 31,1 m: del borde del camino propuesto al bosque más cercano (B*, EIA unión Adenda). */
  cotaPropuesta: [Punto, Punto]
  cajas: Record<'amplia' | 'camino10' | 'tramo' | 'caminosEIA', Caja>
}

function tramoMovido(L: GeometriaArgos['L']): [number, number] {
  const mov = L.axis0.map((p, i) => Math.hypot(p[0] - L.axis_best[i]![0], p[1] - L.axis_best[i]![1]))
  const primero = mov.findIndex((v) => v > 0.5)
  const ultimo = mov.length - 1 - [...mov].reverse().findIndex((v) => v > 0.5)
  return [Math.max(0, primero - 2), Math.min(mov.length - 1, ultimo + 2)]
}

function cotaMasCorta(tramo: Punto[], bosques: Poligono[], hw: number): [Punto, Punto] {
  const verts = bosques.flatMap((poly) => poly.flat())
  let d = Infinity, a: Punto = [0, 0], v: Punto = [0, 0]
  for (const p of tramo) for (const q of verts) {
    const e = Math.hypot(p[0] - q[0], p[1] - q[1])
    if (e < d) { d = e; a = p; v = q }
  }
  const ux = (v[0] - a[0]) / d, uy = (v[1] - a[1]) / d
  return [[a[0] + ux * hw, a[1] + uy * hw], v]
}

export function derivar(G: GeometriaArgos): Derivada {
  const { L, R } = G
  const [i0, i1] = tramoMovido(L)
  const tramo0 = L.axis0.slice(i0, i1 + 1), tramo1 = L.axis_best.slice(i0, i1 + 1)
  const cotaPropuesta = cotaMasCorta(tramo1, [...L.bnp_eia, ...L.bnp_ad], R.hw)
  const [bx, by, bw, bh] = G.bounds
  return {
    i0, i1, tramo0, tramo1, cotaPropuesta,
    cajas: {
      amplia: [bx - 40, by - 140, bw + 80, bh + 180],
      camino10: cajaDe([...L.axis0.slice(100, 310), ...L.axis_best.slice(100, 310), ...L.ad_eia_pt], 95),
      tramo: cajaDe([...tramo0, ...tramo1, ...cotaPropuesta, ...L.ad_eia_pt], 75),
      caminosEIA: cajaDe([...L.fates.map((f) => f.lab), L.eia_min_pt[0]!], 150),
    },
  }
}

/** Puntos que representan un objeto de Argos en el mapa; vacío si el objeto no tiene geometría (falta el dato). */
export function puntosDeObjeto(id: string, G: GeometriaArgos, D: Derivada): Punto[] {
  const { L } = G
  const letra = id.match(/^camino:([A-D])$/)?.[1]
  if (letra) { const f = L.fates.find((x) => x.letter === letra); return f ? [f.lab, ...cajaPuntos(f.eia)] : [] }
  if (id === 'camino:adenda-10') return [...L.axis0.slice(100, 310), ...L.ad_eia_pt]
  if (id === 'camino:adenda-10-rev') return [...D.tramo0, ...D.tramo1, ...D.cotaPropuesta, ...L.ad_eia_pt]
  if (id === 'rodal:C159' || id === 'rodal:C156') return [...L.ad_eia_pt]
  if (id === 'rodal:C290') return [...L.eia_min_pt]
  return []
}

function cajaPuntos(poly: Poligono): Punto[] {
  const [x, y, w, h] = cajaDe(poly.flat(), 0)
  return [[x, y], [x + w, y + h]]
}

export function cajaDeObjetos(objs: string[], G: GeometriaArgos, D: Derivada, pad = 95): Caja | null {
  const pts = objs.flatMap((o) => puntosDeObjeto(o, G, D))
  return pts.length ? cajaDe(pts, pad) : null
}

/** Encuadre del proyecto en cada versión (DESIGN.md 12.2, tabla de rótulos). */
export const cajaDeVersion = (D: Derivada, v: 0 | 1 | 2): Caja => (v === 0 ? D.cajas.caminosEIA : v === 1 ? D.cajas.camino10 : D.cajas.tramo)

function dentro(p: Punto, anillo: Punto[]): boolean {
  let si = false
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const a = anillo[i]!, b = anillo[j]!
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) si = !si
  }
  return si
}

/** Polígono de bosque que contiene el punto (o el de vértice más cercano), para resaltar un rodal. */
export function poligonoEn(p: Punto, polys: Poligono[]): Poligono | null {
  const hit = polys.find((poly) => poly[0] && dentro(p, poly[0]))
  if (hit) return hit
  let mejor: Poligono | null = null, d = Infinity
  for (const poly of polys) for (const q of poly.flat()) { const e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e < d) { d = e; mejor = poly } }
  return mejor
}
