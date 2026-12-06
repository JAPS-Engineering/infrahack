/* Burbujas de agentes, líneas de lectura, partículas y destellos (DESIGN.md 4.3 y 6). Todo sale de eventos. */
import { radioDibujado, type NodoGrafo } from './modelo'
import type { Paleta } from './paleta'

const R = 19
const DIST = 50
const VIAJE = 700
const NACE = 400
const MUERE = 500
const BUSCA = 1200
const DESTELLO = 900
const ETIQUETA_DESTELLO = 2000

interface Burbuja {
  id: string; token: string; sigla: string; letra: string | null
  doc: string | null; angulo: number; pag: number | null
  desde: { doc: string | null; angulo: number; punto: { x: number; y: number } | null }; tViaje: number
  nace: number; muere: number | null; buscaHasta: number
}
interface Destello { doc: string; numero: number; t0: number }

const salida = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 4)

export interface Entorno {
  nodo: (id: string) => NodoGrafo | undefined
  nodos: () => NodoGrafo[]
  borde: (x: number, y: number) => { x: number; y: number }
  /** true si el punto del grafo cae dentro de la mesa visible, con margen. */
  visible: (x: number, y: number) => boolean
}

export class Burbujas {
  private mapa = new Map<string, Burbuja>()
  private destellos: Destello[] = []
  constructor(private entorno: Entorno) {}

  limpiar(): void { this.mapa.clear(); this.destellos = [] }

  hayMovimiento(ahora: number): boolean {
    return this.mapa.size > 0 || this.destellos.some((d) => ahora - d.t0 < ETIQUETA_DESTELLO)
  }

  docsLeidos(): Set<string> {
    return new Set([...this.mapa.values()].filter((b) => b.muere == null && b.doc).map((b) => b.doc!))
  }

  aparece(id: string, token: string, sigla: string, letra: string | null, docs: string[], ahora: number, k: number): void {
    const doc = docs.find((d) => this.entorno.nodo(d)) ?? null
    const n = doc ? this.entorno.nodo(doc) : undefined
    const punto = n ? this.entorno.borde(n.x ?? 0, n.y ?? 0) : null
    const angulo = doc ? this.angulo(doc, id, k) : 0
    this.mapa.set(id, { id, token, sigla, letra, doc, angulo, pag: null, desde: { doc: null, angulo, punto }, tViaje: ahora,
      nace: ahora, muere: null, buscaHasta: 0 })
  }

  lee(id: string, doc: string, pag: number | null, ahora: number, k: number): void {
    const b = this.mapa.get(id)
    if (!b || !this.entorno.nodo(doc)) return
    if (b.doc !== doc) {
      b.desde = { doc: b.doc, angulo: b.angulo, punto: b.doc ? null : b.desde.punto }
      b.tViaje = ahora
      b.doc = doc
      b.angulo = this.angulo(doc, id, k)
    }
    b.pag = pag
    b.buscaHasta = 0
  }

  busca(id: string, ahora: number): void {
    const b = this.mapa.get(id)
    if (b) b.buscaHasta = ahora + BUSCA
  }

  termina(id: string, ahora: number): void {
    const b = this.mapa.get(id)
    if (b && b.muere == null) b.muere = ahora
  }

  destello(doc: string, numero: number, ahora: number): void {
    if (!this.entorno.nodo(doc)) return
    this.destellos = this.destellos.filter((d) => ahora - d.t0 < ETIQUETA_DESTELLO && d.doc !== doc)
    this.destellos.push({ doc, numero, t0: ahora })
  }

  /** Ángulo con más aire alrededor; dos agentes en el mismo documento se abren en abanico de 0,95 rad. */
  private angulo(doc: string, id: string, k: number): number {
    const n = this.entorno.nodo(doc)!
    const otros = [...this.mapa.values()].filter((b) => b.doc === doc && b.id !== id && b.muere == null)
    if (otros.length) {
      const i = otros.length
      return otros[0]!.angulo + 0.95 * Math.ceil(i / 2) * (i % 2 ? 1 : -1)
    }
    const base = Math.atan2(n.y ?? 0, n.x ?? 0)
    const d = radioDibujado(n, k) + DIST / k
    let mejor = -Infinity, elegido = base
    for (let s = 0; s < 24; s++) {
      const a = (s / 24) * Math.PI * 2
      const bx = (n.x ?? 0) + Math.cos(a) * d, by = (n.y ?? 0) + Math.sin(a) * d
      let m = Infinity
      for (const q of this.entorno.nodos()) if (q.id !== doc) m = Math.min(m, Math.hypot((q.x ?? 0) - bx, (q.y ?? 0) - by) - q.r)
      for (const o of this.mapa.values()) if (o.id !== id && o.doc) {
        const p = this.posEn(o.doc, o.angulo, k)
        if (p) m = Math.min(m, Math.hypot(p.x - bx, p.y - by) - R / k)
      }
      const desvio = Math.abs(Math.atan2(Math.sin(a - base), Math.cos(a - base)))
      const fuera = this.entorno.visible(bx, by) ? 0 : 200 / k
      const puntaje = Math.min(m, 70 / k) - desvio * 4 / k - fuera
      if (puntaje > mejor) { mejor = puntaje; elegido = a }
    }
    return elegido
  }

  private posEn(doc: string | null, angulo: number, k: number): { x: number; y: number } | null {
    const n = doc ? this.entorno.nodo(doc) : undefined
    if (!n) return null
    const d = radioDibujado(n, k) + DIST / k
    return { x: (n.x ?? 0) + Math.cos(angulo) * d, y: (n.y ?? 0) + Math.sin(angulo) * d }
  }

  private posicion(b: Burbuja, ahora: number, k: number, reducido: boolean) {
    const destino = this.posEn(b.doc, b.angulo, k) ?? b.desde.punto ?? { x: 0, y: 0 }
    const t = reducido ? 1 : salida((ahora - b.tViaje) / VIAJE)
    const origen = this.posEn(b.desde.doc, b.desde.angulo, k) ?? b.desde.punto ?? destino
    let x = origen.x + (destino.x - origen.x) * t, y = origen.y + (destino.y - origen.y) * t
    let alfa = 1
    if (b.muere != null) {
      const tm = Math.min((ahora - b.muere) / MUERE, 1)
      const n = b.doc ? this.entorno.nodo(b.doc) : undefined
      const ux = n ? x - (n.x ?? 0) : 1, uy = n ? y - (n.y ?? 0) : 0, l = Math.hypot(ux, uy) || 1
      if (!reducido) { x += (ux / l) * (30 / k) * salida(tm); y += (uy / l) * (30 / k) * salida(tm) }
      alfa = 1 - tm
    }
    const escala = reducido ? 1 : 0.4 + 0.6 * salida((ahora - b.nace) / NACE)
    return { x, y, alfa, escala }
  }

  pintar(ctx: CanvasRenderingContext2D, k: number, pal: Paleta, ahora: number, reducido: boolean, pausado: boolean): void {
    const conEtiqueta = new Set(this.destellos.slice(-2))
    for (const d of this.destellos) this.pintarDestello(ctx, d, k, pal, ahora, reducido, conEtiqueta.has(d))
    for (const [id, b] of this.mapa) {
      if (b.muere != null && ahora - b.muere > MUERE) { this.mapa.delete(id); continue }
      const p = this.posicion(b, ahora, k, reducido)
      const color = pal.organismo(b.token)
      const n = b.doc ? this.entorno.nodo(b.doc) : undefined
      const busca = ahora < b.buscaHasta
      if (n && !busca && b.muere == null) this.pintarLectura(ctx, p, n, color, k, pal, ahora, reducido || pausado)
      this.pintarBurbuja(ctx, b, p, color, k, pal, ahora, reducido, busca)
    }
  }

  private pintarLectura(ctx: CanvasRenderingContext2D, p: { x: number; y: number }, n: NodoGrafo, color: string, k: number,
    pal: Paleta, ahora: number, quieto: boolean): void {
    const dx = (n.x ?? 0) - p.x, dy = (n.y ?? 0) - p.y, d = Math.hypot(dx, dy) || 1
    const x1 = p.x + dx / d * (R + 2) / k, y1 = p.y + dy / d * (R + 2) / k
    const x2 = (n.x ?? 0) - dx / d * (radioDibujado(n, k) + 3), y2 = (n.y ?? 0) - dy / d * (radioDibujado(n, k) + 3)
    ctx.save()
    ctx.strokeStyle = color; ctx.lineWidth = 2 / k; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke()
    if (!quieto) {
      for (let j = 0; j < 3; j++) {
        const t = ((ahora * 0.00036) + j / 3) % 1  // del documento a la burbuja
        const px = x2 + (x1 - x2) * t, py = y2 + (y1 - y2) * t
        ctx.beginPath(); ctx.arc(px, py, 2.6 / k, 0, Math.PI * 2)
        ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 1 / k; ctx.strokeStyle = pal.lienzo; ctx.stroke()
      }
    }
    ctx.restore()
  }

  private pintarBurbuja(ctx: CanvasRenderingContext2D, b: Burbuja, p: { x: number; y: number; alfa: number; escala: number },
    color: string, k: number, pal: Paleta, ahora: number, reducido: boolean, busca: boolean): void {
    const r = (R / k) * p.escala
    ctx.save()
    ctx.globalAlpha = p.alfa
    if (b.muere == null) {
      ctx.globalAlpha = p.alfa * 0.7
      ctx.setLineDash([5 / k, 4 / k]); ctx.lineDashOffset = reducido ? 0 : -(ahora / (busca ? 12 : 60)) / k
      ctx.strokeStyle = color; ctx.lineWidth = 1.3 / k
      ctx.beginPath(); ctx.arc(p.x, p.y, r + 5 / k, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([])
      ctx.globalAlpha = p.alfa
    }
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill()
    ctx.lineWidth = 2 / k; ctx.strokeStyle = pal.anilloBurbuja; ctx.stroke()
    ctx.fillStyle = pal.sobreOrganismo; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    const tam = (b.sigla.length > 4 ? 9.5 : 11.5) / k * p.escala
    ctx.font = `700 ${tam}px ${pal.fuente}`
    ctx.fillText(b.sigla, p.x, p.y - (b.letra ? 3 / k : 0))
    if (b.letra) { ctx.font = `600 ${8.5 / k}px ${pal.fuente}`; ctx.fillText(b.letra, p.x, p.y + 7 / k) }
    const rotulo = busca ? 'busca' : b.pag != null ? `pág. ${b.pag}` : null
    if (rotulo && b.muere == null) {
      const n = b.doc ? this.entorno.nodo(b.doc) : undefined
      const derecha = !n || p.x >= (n.x ?? 0) - 1
      ctx.font = `600 ${11 / k}px ${pal.fuente}`; ctx.textAlign = derecha ? 'left' : 'right'
      const x = p.x + (derecha ? 1 : -1) * (r + 9 / k)
      ctx.lineJoin = 'round'; ctx.lineWidth = 4 / k; ctx.strokeStyle = pal.lienzo; ctx.strokeText(rotulo, x, p.y)
      ctx.fillStyle = pal.tinta2; ctx.fillText(rotulo, x, p.y)
    }
    ctx.restore()
  }

  private pintarDestello(ctx: CanvasRenderingContext2D, d: Destello, k: number, pal: Paleta, ahora: number, reducido: boolean, etiqueta: boolean): void {
    const n = this.entorno.nodo(d.doc)
    const t = ahora - d.t0
    if (!n || t > ETIQUETA_DESTELLO) return
    const x = n.x ?? 0, y = n.y ?? 0
    ctx.save()
    ctx.strokeStyle = pal.hallazgo
    if (reducido || t < DESTELLO) {
      ctx.lineWidth = 3 / k; ctx.beginPath(); ctx.arc(x, y, radioDibujado(n, k) + 5 / k, 0, Math.PI * 2); ctx.stroke()
    }
    if (!reducido && t < DESTELLO) {
      const s = salida(t / DESTELLO)
      ctx.globalAlpha = 0.5 * (1 - t / DESTELLO); ctx.lineWidth = 1.6 / k
      ctx.beginPath(); ctx.arc(x, y, radioDibujado(n, k) + (13 * s) / k, 0, Math.PI * 2); ctx.stroke()
      ctx.globalAlpha = 0.22 * (1 - t / DESTELLO); ctx.lineWidth = 1 / k
      ctx.beginPath(); ctx.arc(x, y, radioDibujado(n, k) + (22 * s) / k, 0, Math.PI * 2); ctx.stroke()
    }
    ctx.globalAlpha = 1
    if (!etiqueta) { ctx.restore(); return }
    const texto = `N.º ${d.numero} encontrado`
    ctx.font = `700 ${11.5 / k}px ${pal.fuente}`
    const w = ctx.measureText(texto).width + 16 / k, h = 22 / k
    const rn = radioDibujado(n, k)
    const izq = x - rn - w - 8 / k
    const bx = this.entorno.visible(izq, y) ? izq : x + rn + 8 / k, by = y - rn - h - 6 / k
    ctx.fillStyle = pal.hallazgo; ctx.beginPath(); ctx.roundRect(bx, by, w, h, 3 / k); ctx.fill()
    ctx.fillStyle = pal.sobreHallazgo; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
    ctx.fillText(texto, bx + 8 / k, by + h / 2 + 0.5 / k)
    ctx.restore()
  }
}
