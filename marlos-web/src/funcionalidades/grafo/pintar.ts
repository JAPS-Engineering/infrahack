/* Gramática visual del grafo (DESIGN.md 4.1 y 4.2; fuente: bocetos/grafo.js) dibujada en canvas. */
import { factorCuenta } from './agrupacion'
import { formaNodo, fuenteNumero, nodoDe, radioDibujado, type EnlaceGrafo, type NodoGrafo } from './modelo'
import type { Caja, Lado } from './etiquetas'
import type { Paleta } from './paleta'

export const DUR_NODO = 520
export const DUR_AROS = 900
export const DUR_ENLACE = 600

const salida = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4)
/** Grosor que no baja de su valor en pantalla al alejar el zoom. */
export const grosor = (w: number, k: number) => w / Math.min(k, 1)

export interface EstadoNodo { ahora: number; opacidad: number; resaltado: boolean; foco: boolean; reducido: boolean }

export function pintarNodo(ctx: CanvasRenderingContext2D, n: NodoGrafo, k: number, pal: Paleta, e: EstadoNodo): void {
  const x = n.x ?? 0, y = n.y ?? 0
  const t = n.nace == null || e.reducido ? 1 : salida((e.ahora - n.nace) / DUR_NODO)
  const rd = radioDibujado(n, k)
  const r = rd * (0.6 + 0.4 * t)
  ctx.save()
  ctx.globalAlpha = e.opacidad * t
  const forma = formaNodo(n)
  if (forma === 'capitulo' || forma === 'centro') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = pal.tinta; ctx.fill()
    if (forma === 'centro') {
      // segundo anillo fino: el capítulo viene en partes, que lo rodean como satélites
      ctx.beginPath(); ctx.arc(x, y, r + 3.2, 0, Math.PI * 2); ctx.lineWidth = grosor(1, k); ctx.strokeStyle = pal.tinta3; ctx.stroke()
    }
    ctx.fillStyle = pal.lienzo
    ctx.font = `700 ${fuenteNumero(r, k)}px ${pal.fuente}`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(String(n.capitulo ?? ''), x, y + r * 0.04)
  } else if (forma === 'parte') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = pal.tinta2; ctx.fill()
    ctx.fillStyle = pal.lienzo
    const sigla = n.sigla ?? ''
    ctx.font = `700 ${Math.max(fuenteNumero(r, k), sigla.length > 1 ? 0 : r * 0.9)}px ${pal.fuente}`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(sigla, x, y + r * 0.04)
  } else if (forma === 'anexo' || forma === 'portada') {
    ctx.beginPath(); ctx.roundRect(x - r, y - r, 2 * r, 2 * r, 2.5)
    ctx.fillStyle = pal.superficie; ctx.fill()
    ctx.lineWidth = grosor(1.6, k); ctx.strokeStyle = pal.tinta; ctx.stroke()
    if (forma === 'anexo') {
      ctx.beginPath(); ctx.lineWidth = grosor(1, k); ctx.strokeStyle = pal.tinta3
      ctx.moveTo(x - r * 0.5, y - r * 0.25); ctx.lineTo(x + r * 0.5, y - r * 0.25)
      ctx.moveTo(x - r * 0.5, y + r * 0.2); ctx.lineTo(x + r * 0.3, y + r * 0.2)
      ctx.stroke()
    }
  } else if (forma === 'apendice') {
    ctx.beginPath(); ctx.roundRect(x - r, y - r, 2 * r, 2 * r, 1.5); ctx.fillStyle = pal.tinta3; ctx.fill()
  } else if (forma === 'faltante') {
    // discreto en su racimo: algo más tenue que un documento, siempre con su "?"
    ctx.globalAlpha *= 0.85
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = pal.faltanteSuave; ctx.fill()
    ctx.setLineDash([2.4, 2]); ctx.lineWidth = grosor(1.2, k); ctx.strokeStyle = pal.faltante; ctx.stroke(); ctx.setLineDash([])
    ctx.fillStyle = pal.faltante; ctx.font = `700 ${Math.round(r * 1.3)}px ${pal.fuente}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('?', x, y + 0.5)
  } else {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = pal.superficie; ctx.fill()
    ctx.lineWidth = grosor(1.4, k); ctx.strokeStyle = pal.tinta; ctx.stroke()
  }
  if (n.nace != null && !e.reducido) {
    const ta = (e.ahora - n.nace) / DUR_AROS
    if (ta < 1) {
      const s = salida(ta)
      ctx.globalAlpha = e.opacidad * (1 - ta)
      ctx.lineWidth = grosor(1.2, k); ctx.strokeStyle = pal.tinta
      ctx.beginPath(); ctx.arc(x, y, rd + 6 * s, 0, Math.PI * 2); ctx.globalAlpha *= 0.55; ctx.stroke()
      ctx.globalAlpha = e.opacidad * (1 - ta) * 0.22
      ctx.beginPath(); ctx.arc(x, y, rd + 12 * s, 0, Math.PI * 2); ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
  if (e.resaltado) { ctx.beginPath(); ctx.arc(x, y, rd + 7, 0, Math.PI * 2); ctx.lineWidth = grosor(2.2, k); ctx.strokeStyle = pal.tinta; ctx.stroke() }
  if (e.foco) { ctx.beginPath(); ctx.arc(x, y, rd + 5 + 4 / k, 0, Math.PI * 2); ctx.lineWidth = 2 / k; ctx.strokeStyle = pal.foco; ctx.stroke() }
  ctx.restore()
}

export interface EstadoEnlace { ahora: number; opacidad: number; tocaResaltado: boolean; reciente: boolean; reducido: boolean }

function extremos(e: EnlaceGrafo, k: number) {
  const a = nodoDe(e.source), b = nodoDe(e.target)
  if (!a || !b || a.x == null || b.x == null || a.y == null || b.y == null) return null
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1
  const ra = radioDibujado(a, k), rb = radioDibujado(b, k)
  return { a, b, dx, dy, d, x1: a.x + dx / d * (ra + 2), y1: a.y + dy / d * (ra + 2), x2: b.x - dx / d * (rb + 3), y2: b.y - dy / d * (rb + 3) }
}

export function pintarEnlace(ctx: CanvasRenderingContext2D, e: EnlaceGrafo, k: number, pal: Paleta, est: EstadoEnlace): void {
  const p = extremos(e, k)
  if (!p) return
  const { b, dx, dy, d, x1, y1, x2, y2 } = p
  const t = e.nace == null || est.reducido ? 1 : (est.ahora - e.nace) / DUR_ENLACE
  ctx.save()
  ctx.globalAlpha = est.opacidad
  ctx.lineCap = 'butt'
  if (t < 1) {
    const s = salida(t)
    ctx.strokeStyle = pal.tinta2; ctx.lineWidth = grosor(1.3, k); ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * s, y1 + (y2 - y1) * s); ctx.stroke()
    ctx.fillStyle = pal.tinta; ctx.beginPath(); ctx.arc(x1 + (x2 - x1) * s, y1 + (y2 - y1) * s, 3, 0, Math.PI * 2); ctx.fill()
    ctx.restore()
    return
  }
  const fuerte = est.tocaResaltado || est.reciente
  // aristas fundidas: el grosor crece con la cantidad de relaciones que resume (DESIGN.md 4.4)
  const f = factorCuenta(e.cuenta)
  if (e.verbo === 'parte_de') {
    // estructura en reposo: trazo muy suave; se aviva al resaltar o al llegar
    ctx.globalAlpha = est.opacidad * (fuerte ? 1 : 0.42)
    ctx.strokeStyle = est.reciente ? pal.tinta2 : pal.tinta3; ctx.lineWidth = grosor(1.1, k)
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
  } else if (e.verbo === 'trata_tema') {
    const mx = (x1 + x2) / 2 - dy / d * 26, my = (y1 + y2) / 2 + dx / d * 26
    ctx.strokeStyle = fuerte ? pal.tinta2 : pal.lineaFuerte; ctx.lineWidth = grosor(1.2 * f, k); ctx.lineCap = 'round'
    ctx.setLineDash([1, 4]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke()
  } else if (e.verbo === 'pas') {
    ctx.strokeStyle = pal.tinta; ctx.lineWidth = grosor(3 * Math.min(f, 1.6), k); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
    ctx.strokeStyle = pal.lienzo; ctx.lineWidth = grosor(1, k); ctx.stroke()
  } else {
    const aFalt = b.faltante
    const color = aFalt ? pal.faltante : fuerte ? (est.reciente ? pal.tinta2 : pal.tinta) : pal.lineaFuerte
    ctx.globalAlpha = est.opacidad * (fuerte ? 1 : aFalt ? 0.5 : 0.55)
    ctx.strokeStyle = color; ctx.lineWidth = grosor((est.tocaResaltado ? 1.6 : 1) * f, k)
    if (aFalt) ctx.setLineDash([4, 3])
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([])
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x2, y2, grosor(1.9, k), 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

/** Área de puntero de una arista (para la ficha con su motivo). */
export function areaEnlace(ctx: CanvasRenderingContext2D, e: EnlaceGrafo, color: string, k: number): void {
  const p = extremos(e, k)
  if (!p) return
  ctx.strokeStyle = color; ctx.lineWidth = 8 / k
  ctx.beginPath(); ctx.moveTo(p.x1, p.y1); ctx.lineTo(p.x2, p.y2); ctx.stroke()
}

/** Etiqueta ya ubicada por `ubicarEtiquetas` (caja en unidades del grafo). Se dibuja en píxeles de pantalla: una fuente
 *  de 11/k unidades escalada por el zoom deja el trazo del halo y el relleno desalineados (el texto se ve doble). */
export function pintarEtiqueta(ctx: CanvasRenderingContext2D, texto: string, caja: Caja, lado: Lado, k: number, pal: Paleta,
  e: { capitulo: boolean; faltante: boolean; opacidad: number }): void {
  const gx = lado === 'der' ? caja.x0 : lado === 'izq' ? caja.x1 : (caja.x0 + caja.x1) / 2
  const gy = (caja.y0 + caja.y1) / 2
  const m = ctx.getTransform()
  const dpr = m.a / k || 1
  const x = m.a * gx + m.c * gy + m.e, y = m.b * gx + m.d * gy + m.f
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = e.opacidad
  ctx.font = `${e.capitulo ? 600 : 500} ${(e.capitulo ? 12.5 : 11) * dpr}px ${pal.fuente}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = lado === 'der' ? 'left' : lado === 'izq' ? 'right' : 'center'
  ctx.lineJoin = 'round'; ctx.lineWidth = 4 * dpr; ctx.strokeStyle = pal.lienzo
  ctx.strokeText(texto, x, y)
  ctx.fillStyle = e.faltante ? pal.faltante : pal.tinta2
  ctx.fillText(texto, x, y)
  ctx.restore()
}

/** Fuente de una etiqueta (para medirla antes de ubicarla). */
export const fuenteEtiqueta = (capitulo: boolean, k: number, pal: Paleta) => `${capitulo ? 600 : 500} ${(capitulo ? 12.5 : 11) / k}px ${pal.fuente}`
