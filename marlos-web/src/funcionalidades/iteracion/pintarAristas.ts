/* Aristas y rótulos del grafo de la evaluación: parte_de, remite_a, "exige" como la curva punteada de trata_tema,
   autoría en el color del organismo al 55 % y las observaciones (abierta, resuelta, recién resuelta). */
import type { Caja, Lado } from '../grafo/etiquetas'
import { grosor } from '../grafo/pintar'
import { DUR_ARISTA, type AristaEscena, type NodoEscena, type PaletaEvaluacion } from './pintarEvaluacion'

const nodo = (x: string | NodoEscena) => (typeof x === 'string' ? null : x)

function extremos(e: AristaEscena) {
  const a = nodo(e.source), b = nodo(e.target)
  if (!a || !b || a.x == null || a.y == null || b.x == null || b.y == null) return null
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1
  return { x1: a.x + (dx / d) * (a.r + 2), y1: a.y + (dy / d) * (a.r + 2), x2: b.x - (dx / d) * (b.r + 3), y2: b.y - (dy / d) * (b.r + 3), dx, dy, d }
}

function sello(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, p: PaletaEvaluacion, k: number) {
  ctx.setLineDash([])
  ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fillStyle = p.superficie; ctx.fill()
  ctx.lineWidth = grosor(1.4, k); ctx.strokeStyle = color; ctx.stroke()
  ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x - 1, y + 2.2); ctx.lineTo(x + 3, y - 2.2); ctx.lineWidth = grosor(1.6, k); ctx.stroke()
}

export function pintarArista(ctx: CanvasRenderingContext2D, e: AristaEscena, k: number, p: PaletaEvaluacion, ahora: number, vel: number, reducido: boolean): void {
  const q = extremos(e)
  if (!q) return
  const { x1, y1, dx, dy, d } = q
  const t = e.nace == null || reducido ? 1 : Math.min(((ahora - e.nace) * vel) / DUR_ARISTA, 1)
  const x2 = x1 + (q.x2 - x1) * t, y2 = y1 + (q.y2 - y1) * t
  ctx.save()
  ctx.lineCap = 'butt'
  const recta = (color: string, w: number, guion: number[] = []) => {
    ctx.strokeStyle = color; ctx.lineWidth = grosor(w, k); ctx.setLineDash(guion)
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([])
  }
  const mx = (x1 + q.x2) / 2, my = (y1 + q.y2) / 2
  if (e.estilo === 'parte') recta(p.tinta3, 1.1)
  else if (e.estilo === 'remite') {
    ctx.globalAlpha = 0.7; recta(p.lineaFuerte, 1)
    if (t >= 1) { ctx.fillStyle = p.lineaFuerte; ctx.beginPath(); ctx.arc(q.x2, q.y2, grosor(1.9, k), 0, Math.PI * 2); ctx.fill() }
  } else if (e.estilo === 'exige') {
    ctx.globalAlpha = t
    const cx = mx - (dy / d) * 20, cy = my + (dx / d) * 20
    ctx.strokeStyle = p.lineaFuerte; ctx.lineWidth = grosor(1.3, k); ctx.lineCap = 'round'; ctx.setLineDash([1, 4])
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, q.x2, q.y2); ctx.stroke(); ctx.setLineDash([])
  } else if (e.estilo === 'autoria') {
    ctx.globalAlpha = 0.55; recta(p.organismo(e.color ?? '--o-otro'), 1.2)
  } else if (e.estilo === 'abierta') {
    recta(p.hallazgo, 1.5)
    if (t >= 1) { ctx.fillStyle = p.hallazgo; ctx.beginPath(); ctx.arc(mx, my, 3.2, 0, Math.PI * 2); ctx.fill() }
  } else if (e.estilo === 'resuelta') {
    recta(p.verificada, 1.5, [5, 3]); if (t >= 1) sello(ctx, mx, my, p.verificada, p, k)
  } else {
    recta(p.verificada, 2.6); if (t >= 1) sello(ctx, mx, my, p.verificada, p, k)
  }
  ctx.restore()
}

/** Ancla del rótulo de una observación: "N.º 8" a 62 % del recorrido; "N.º 9 resuelta" al medio, junto al sello. */
export function anclaRotuloArista(e: AristaEscena, corrida = 0): { x: number; y: number; r: number } | null {
  const q = extremos(e)
  if (!q || !e.texto) return null
  // `corrida`: si el lugar de siempre está tomado, el rótulo se corre a lo largo de su arista
  const f = Math.min(Math.max((e.estilo === 'abierta' ? 0.62 : 0.5) + corrida, 0.2), 0.85)
  return { x: q.x1 + (q.x2 - q.x1) * f, y: q.y1 + (q.y2 - q.y1) * f, r: e.estilo === 'abierta' ? 4 : 7.5 }
}

/** Fuente de un rótulo en píxeles de pantalla (se divide por k al pintar en unidades del grafo). */
export function fuenteRotulo(tipo: 'arista' | 'doc' | 'nodo', escala: number, p: PaletaEvaluacion, k = 1): string {
  const [peso, px] = tipo === 'arista' ? [700, 10.5] : tipo === 'doc' ? [700, 12.5] : [600, 11]
  return `${peso} ${(px * escala) / k}px ${p.fuente}`
}

/** Pinta un rótulo ya ubicado (etiquetas.ts) en su caja, con halo del color de la mesa. */
export function pintarRotulo(ctx: CanvasRenderingContext2D, texto: string, caja: Caja, lado: Lado, k: number, p: PaletaEvaluacion, fuente: string, color: string): void {
  ctx.save()
  ctx.font = fuente; ctx.textBaseline = 'middle'
  ctx.textAlign = lado === 'der' ? 'left' : lado === 'izq' ? 'right' : 'center'
  const x = lado === 'der' ? caja.x0 : lado === 'izq' ? caja.x1 : (caja.x0 + caja.x1) / 2, y = (caja.y0 + caja.y1) / 2
  ctx.lineJoin = 'round'; ctx.lineWidth = 4 / k; ctx.strokeStyle = p.lienzo; ctx.strokeText(texto, x, y)
  ctx.fillStyle = color; ctx.fillText(texto, x, y)
  ctx.restore()
}
