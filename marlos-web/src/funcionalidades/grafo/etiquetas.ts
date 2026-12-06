/* Etiquetas sin choques (DESIGN.md 4.4): se ubican de mayor a menor prioridad; cada una prueba sus lados en orden y
   se queda en el primero libre. La de menor prioridad que no cabe no se dibuja. Unidades del grafo. */
export type Lado = 'der' | 'izq' | 'abajo' | 'arriba'

export interface Candidata {
  id: string
  x: number; y: number; r: number
  ancho: number; alto: number
  prioridad: number
  lados: Lado[]
  /** Se dibuja aunque choque (resaltado, foco, puntero). */
  forzada?: boolean
}
export interface Caja { x0: number; y0: number; x1: number; y1: number }
export interface Ubicada { id: string; lado: Lado; caja: Caja }
export interface Obstaculo { id: string; x: number; y: number; r: number }

export function cajaEn(c: Candidata, lado: Lado, sep: number): Caja {
  const { x, y, r, ancho, alto } = c
  if (lado === 'der') return { x0: x + r + sep, y0: y - alto / 2, x1: x + r + sep + ancho, y1: y + alto / 2 }
  if (lado === 'izq') return { x0: x - r - sep - ancho, y0: y - alto / 2, x1: x - r - sep, y1: y + alto / 2 }
  if (lado === 'abajo') return { x0: x - ancho / 2, y0: y + r + sep, x1: x + ancho / 2, y1: y + r + sep + alto }
  return { x0: x - ancho / 2, y0: y - r - sep - alto, x1: x + ancho / 2, y1: y - r - sep }
}

const chocan = (a: Caja, b: Caja) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1

function tocaCirculo(c: Caja, o: Obstaculo): boolean {
  const px = Math.max(c.x0, Math.min(o.x, c.x1)), py = Math.max(c.y0, Math.min(o.y, c.y1))
  return Math.hypot(px - o.x, py - o.y) < o.r
}

const dentro = (c: Caja, l: Caja) => c.x0 >= l.x0 && c.x1 <= l.x1 && c.y0 >= l.y0 && c.y1 <= l.y1

/** `limites`: la parte visible del lienzo; una etiqueta que se saldría prueba el lado siguiente. */
export function ubicarEtiquetas(candidatas: Candidata[], obstaculos: Obstaculo[], sep: number, limites?: Caja): Ubicada[] {
  const orden = [...candidatas].sort((a, b) => b.prioridad - a.prioridad || b.r - a.r || a.id.localeCompare(b.id))
  const puestas: Ubicada[] = []
  for (const c of orden) {
    let elegida: Ubicada | null = null
    for (const lado of c.lados) {
      const caja = cajaEn(c, lado, sep)
      if (limites && !dentro(caja, limites)) continue
      if (puestas.some((p) => chocan(p.caja, caja))) continue
      if (obstaculos.some((o) => o.id !== c.id && Math.hypot(o.x - c.x, o.y - c.y) > c.r && tocaCirculo(caja, o))) continue
      elegida = { id: c.id, lado, caja }
      break
    }
    // forzada: si ningún lado está libre, va al que quepa en el lienzo tapando menos nodos
    if (!elegida && c.forzada) {
      const tapa = (l: Lado) => obstaculos.filter((o) => o.id !== c.id && Math.hypot(o.x - c.x, o.y - c.y) > c.r && tocaCirculo(cajaEn(c, l, sep), o)).length
      const caben = c.lados.filter((l) => (!limites || dentro(cajaEn(c, l, sep), limites)) && !puestas.some((p) => chocan(p.caja, cajaEn(c, l, sep))))
      const lado = caben.reduce<Lado | undefined>((m, l) => (m == null || tapa(l) < tapa(m) ? l : m), undefined)
        ?? c.lados.find((l) => !limites || dentro(cajaEn(c, l, sep), limites)) ?? c.lados[0]
      const caja = lado ? cajaEn(c, lado, sep) : null
      if (lado && caja && !puestas.some((p) => chocan(p.caja, caja))) elegida = { id: c.id, lado, caja }
      else if (lado && caja && c.prioridad >= 90) elegida = { id: c.id, lado, caja }
    }
    if (elegida) puestas.push(elegida)
  }
  return puestas
}

/** Recorta una etiqueta larga en reposo; entera al pasar el puntero o con foco. */
export function recortarEtiqueta(t: string, max: number): string {
  const limpio = t.replace(/\s+rev\.?\s*\d+(?:\.\w+)?\.?$/i, '').trim()
  return limpio.length <= max ? limpio : limpio.slice(0, max - 1).trimEnd() + '…'
}
