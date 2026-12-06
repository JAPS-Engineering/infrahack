/* Gramática visual del grafo (DESIGN.md 4.1 y 4.2; fuente: bocetos/grafo.js) dibujada en canvas. */
import { formaNodo, nodoDe, type EnlaceGrafo, type NodoGrafo } from './modelo'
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
  const r = n.r * (0.6 + 0.4 * t)
  ctx.save()
  ctx.globalAlpha = e.opacidad * t
  const forma = formaNodo(n)
  if (forma === 'capitulo') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = pal.tinta; ctx.fill()
    ctx.fillStyle = pal.lienzo
    ctx.font = `700 ${Math.max(10, r * 0.72)}px ${pal.fuente}`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(String(n.capitulo ?? ''), x, y + r * 0.04)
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
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = pal.faltanteSuave; ctx.fill()
    ctx.setLineDash([3, 2.4]); ctx.lineWidth = grosor(1.5, k); ctx.strokeStyle = pal.faltante; ctx.stroke(); ctx.setLineDash([])
    ctx.fillStyle = pal.faltante; ctx.font = `700 10px ${pal.fuente}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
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
      ctx.beginPath(); ctx.arc(x, y, n.r + 6 * s, 0, Math.PI * 2); ctx.globalAlpha *= 0.55; ctx.stroke()
      ctx.globalAlpha = e.opacidad * (1 - ta) * 0.22
      ctx.beginPath(); ctx.arc(x, y, n.r + 12 * s, 0, Math.PI * 2); ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
  if (e.resaltado) { ctx.beginPath(); ctx.arc(x, y, n.r + 7, 0, Math.PI * 2); ctx.lineWidth = grosor(2.2, k); ctx.strokeStyle = pal.tinta; ctx.stroke() }
  if (e.foco) { ctx.beginPath(); ctx.arc(x, y, n.r + 5 + 4 / k, 0, Math.PI * 2); ctx.lineWidth = 2 / k; ctx.strokeStyle = pal.foco; ctx.stroke() }
  ctx.restore()
}

export interface EstadoEnlace { ahora: number; opacidad: number; tocaResaltado: boolean; reciente: boolean; reducido: boolean }

function extremos(e: EnlaceGrafo) {
  const a = nodoDe(e.source), b = nodoDe(e.target)
  if (!a || !b || a.x == null || b.x == null || a.y == null || b.y == null) return null
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1
  return { a, b, dx, dy, d, x1: a.x + dx / d * (a.r + 2), y1: a.y + dy / d * (a.r + 2), x2: b.x - dx / d * (b.r + 3), y2: b.y - dy / d * (b.r + 3) }
}

export function pintarEnlace(ctx: CanvasRenderingContext2D, e: EnlaceGrafo, k: number, pal: Paleta, est: EstadoEnlace): void {
  const p = extremos(e)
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
  if (e.verbo === 'parte_de') {
    ctx.strokeStyle = est.reciente ? pal.tinta2 : pal.tinta3; ctx.lineWidth = grosor(1.1, k)
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
  } else if (e.verbo === 'trata_tema') {
    const mx = (x1 + x2) / 2 - dy / d * 26, my = (y1 + y2) / 2 + dx / d * 26
    ctx.strokeStyle = fuerte ? pal.tinta2 : pal.lineaFuerte; ctx.lineWidth = grosor(1.2, k); ctx.lineCap = 'round'
    ctx.setLineDash([1, 4]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke()
  } else if (e.verbo === 'pas') {
    ctx.strokeStyle = pal.tinta; ctx.lineWidth = grosor(3, k); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
    ctx.strokeStyle = pal.lienzo; ctx.lineWidth = grosor(1, k); ctx.stroke()
  } else {
    const aFalt = b.faltante
    const color = aFalt ? pal.faltante : fuerte ? (est.reciente ? pal.tinta2 : pal.tinta) : pal.lineaFuerte
    ctx.globalAlpha = est.opacidad * (fuerte ? 1 : aFalt ? 0.5 : 0.55)
    ctx.strokeStyle = color; ctx.lineWidth = grosor(est.tocaResaltado ? 1.6 : 1, k)
    if (aFalt) ctx.setLineDash([4, 3])
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([])
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x2, y2, grosor(1.9, k), 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}

/** Área de puntero de una arista (para la ficha con su motivo). */
export function areaEnlace(ctx: CanvasRenderingContext2D, e: EnlaceGrafo, color: string, k: number): void {
  const p = extremos(e)
  if (!p) return
  ctx.strokeStyle = color; ctx.lineWidth = 8 / k
  ctx.beginPath(); ctx.moveTo(p.x1, p.y1); ctx.lineTo(p.x2, p.y2); ctx.stroke()
}

export function pintarEtiqueta(ctx: CanvasRenderingContext2D, n: NodoGrafo, texto: string, k: number, pal: Paleta,
  izquierda: boolean, opacidad: number): void {
  const capitulo = n.tipo === 'capitulo' && !n.faltante
  const tam = (capitulo ? 12.5 : 11) / k
  ctx.save()
  ctx.globalAlpha = opacidad
  ctx.font = `${capitulo ? 600 : 500} ${tam}px ${pal.fuente}`
  ctx.textAlign = izquierda ? 'right' : 'left'; ctx.textBaseline = 'middle'
  const x = (n.x ?? 0) + (izquierda ? -1 : 1) * (n.r + 6 / k), y = n.y ?? 0
  ctx.lineJoin = 'round'; ctx.lineWidth = 4 / k; ctx.strokeStyle = pal.lienzo
  ctx.strokeText(texto, x, y)
  ctx.fillStyle = n.faltante ? pal.faltante : pal.tinta2
  ctx.fillText(texto, x, y)
  ctx.restore()
}
