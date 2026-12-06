/* Pintores del grafo de la evaluación (DESIGN.md 12.4) en canvas: mismos trazos que la sección 4, seis tipos de nodo y
   las aristas de observación según su estado. Sin halos ni brillos: el cierre en la RCA es un sello. */
import { grosor } from '../grafo/pintar'
import type { Paleta } from '../grafo/paleta'
import type { AristaVista, NodoVista } from './modeloEvaluacion'

export interface PaletaEvaluacion extends Paleta { verificada: string; bosque: string; cauce: string }
export type NodoEscena = NodoVista & { x?: number; y?: number; nace: number | null; destello: number | null }
export type AristaEscena = Omit<AristaVista, 'de' | 'a'> & { source: string | NodoEscena; target: string | NodoEscena; nace: number | null }

export const DUR_NODO = 520
export const DUR_AROS = 900
export const DUR_ARISTA = 600
const salida = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4)

function rombo(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath()
}

function dentroDe(ctx: CanvasRenderingContext2D, p: PaletaEvaluacion, n: NodoEscena, x: number, y: number, r: number, k: number) {
  if (n.forma === 'bosque') {
    ctx.save(); ctx.clip()
    ctx.fillStyle = p.bosque
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { ctx.beginPath(); ctx.arc(x + i * 4, y + j * 4, 0.9, 0, Math.PI * 2); ctx.fill() }
    ctx.restore()
  } else if (n.forma === 'agua') {
    ctx.beginPath(); ctx.moveTo(x - r * 0.55, y + 2); ctx.bezierCurveTo(x - 3, y - 3, x - 1, y + 4, x + 1, y); ctx.bezierCurveTo(x + 2.5, y - 2, x + 3.5, y - 1, x + r * 0.55, y - 2)
    ctx.strokeStyle = p.cauce; ctx.lineWidth = grosor(1.4, k); ctx.stroke()
  } else if (n.forma === 'compromiso') {
    ctx.save(); ctx.clip(); ctx.strokeStyle = p.tinta2; ctx.lineWidth = grosor(1, k)
    for (let i = -20; i <= 20; i += 4) { ctx.beginPath(); ctx.moveTo(x + i - 8, y + 8); ctx.lineTo(x + i + 8, y - 8); ctx.stroke() }
    ctx.restore()
  }
}

export function pintarNodoEvaluacion(ctx: CanvasRenderingContext2D, n: NodoEscena, k: number, p: PaletaEvaluacion, ahora: number, vel: number, reducido: boolean): void {
  const x = n.x ?? 0, y = n.y ?? 0
  const t = n.nace == null || reducido ? 1 : salida(((ahora - n.nace) * vel) / DUR_NODO)
  const r = n.r * (0.6 + 0.4 * t)
  ctx.save()
  ctx.globalAlpha = t
  if (n.forma === 'doc' || n.forma === 'rca') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = p.tinta; ctx.fill()
    if (n.forma === 'rca') for (const d of [4, 7]) { ctx.beginPath(); ctx.arc(x, y, r + d, 0, Math.PI * 2); ctx.lineWidth = grosor(1.3, k); ctx.strokeStyle = p.tinta; ctx.stroke() }
  } else if (n.forma === 'anexo') {
    ctx.beginPath(); ctx.roundRect(x - r, y - r, 2 * r, 2 * r, 2.5); ctx.fillStyle = p.superficie; ctx.fill()
    ctx.lineWidth = grosor(1.5, k); ctx.strokeStyle = p.tinta; ctx.stroke()
    ctx.beginPath(); ctx.lineWidth = grosor(1, k); ctx.moveTo(x - r * 0.5, y - r * 0.2); ctx.lineTo(x + r * 0.5, y - r * 0.2); ctx.moveTo(x - r * 0.5, y + r * 0.3); ctx.lineTo(x + r * 0.15, y + r * 0.3); ctx.stroke()
  } else if (n.forma === 'obra' || n.forma === 'obraReemplazada') {
    rombo(ctx, x, y, r)
    const llena = n.forma === 'obra'
    ctx.fillStyle = llena ? p.tinta : p.superficie; ctx.fill()
    if (!llena) { ctx.setLineDash([3, 2]); ctx.lineWidth = grosor(1.4, k); ctx.strokeStyle = p.tinta3; ctx.stroke(); ctx.setLineDash([]) }
  } else if (n.forma === 'bosque' || n.forma === 'agua') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = p.superficie; ctx.fill()
    dentroDe(ctx, p, n, x, y, r, k)
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = grosor(1.4, k); ctx.strokeStyle = n.forma === 'bosque' ? p.bosque : p.cauce; ctx.stroke()
  } else if (n.forma === 'norma') {
    ctx.beginPath(); ctx.roundRect(x - r, y - r, 2 * r, 2 * r, 1); ctx.fillStyle = p.tinta3; ctx.fill()
  } else if (n.forma === 'compromiso') {
    ctx.beginPath(); ctx.rect(x - 14, y - 7, 28, 14); ctx.fillStyle = p.superficie; ctx.fill()
    dentroDe(ctx, p, n, x, y, r, k)
    ctx.beginPath(); ctx.rect(x - 14, y - 7, 28, 14); ctx.lineWidth = grosor(1.2, k); ctx.strokeStyle = p.tinta2; ctx.stroke()
  } else if (n.forma === 'org') {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = p.organismo(n.color ?? '--o-otro'); ctx.fill()
    ctx.lineWidth = 2 / Math.min(k, 1); ctx.strokeStyle = p.anilloBurbuja; ctx.stroke()
    ctx.fillStyle = p.sobreOrganismo; ctx.font = `700 ${n.etiqueta.length > 4 ? 9.5 : 11}px ${p.fuente}`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n.etiqueta, x, y + 0.5)
  }
  pintarAros(ctx, n, k, p, ahora, vel, reducido)
  ctx.restore()
}

function pintarAros(ctx: CanvasRenderingContext2D, n: NodoEscena, k: number, p: PaletaEvaluacion, ahora: number, vel: number, reducido: boolean) {
  const x = n.x ?? 0, y = n.y ?? 0
  ctx.globalAlpha = 1
  if (n.nace != null && !reducido) {
    const ta = ((ahora - n.nace) * vel) / DUR_AROS
    if (ta < 1) for (const [d, a] of [[6, 0.55], [12, 0.22]] as const) {
      ctx.globalAlpha = (1 - ta) * a; ctx.lineWidth = grosor(1.2, k); ctx.strokeStyle = p.tinta
      ctx.beginPath(); ctx.arc(x, y, n.r + d * salida(ta), 0, Math.PI * 2); ctx.stroke()
    }
  }
  if (n.destello != null) {
    const td = ((ahora - n.destello) * vel) / (reducido ? 2000 : DUR_AROS)
    if (td < 1) {
      ctx.globalAlpha = 1; ctx.strokeStyle = p.hallazgo; ctx.lineWidth = grosor(3, k)
      ctx.beginPath(); ctx.arc(x, y, n.r + 4, 0, Math.PI * 2); ctx.stroke()
      if (!reducido) for (const d of [13, 22]) {
        ctx.globalAlpha = 1 - td; ctx.lineWidth = grosor(1.4, k)
        ctx.beginPath(); ctx.arc(x, y, n.r + d * salida(td), 0, Math.PI * 2); ctx.stroke()
      }
    }
  }
  ctx.globalAlpha = 1
}
