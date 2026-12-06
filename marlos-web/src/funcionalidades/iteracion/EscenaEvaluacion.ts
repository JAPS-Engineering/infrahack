/* Escena del grafo de la evaluación: una instancia de force-graph con montar y destruir. Recibe el modelo de cada
   instante; al avanzar, lo nuevo entra con su coreografía; al retroceder o saltar, cambia sin animar. */
import ForceGraph, { type ForceGraphInstance, type LinkObject, type NodeObject } from 'force-graph'
import { cajaEn, recortarEtiqueta, ubicarEtiquetas, type Caja, type Candidata, type Lado, type Obstaculo } from '../grafo/etiquetas'
import { leerPaleta } from '../grafo/paleta'
import type { ModeloEvaluacion } from './modeloEvaluacion'
import { anclaRotuloArista, fuenteRotulo, pintarArista, pintarRotulo } from './pintarAristas'
import { pintarNodoEvaluacion, type AristaEscena, type NodoEscena, type PaletaEvaluacion } from './pintarEvaluacion'

const N = (x: NodeObject) => x as unknown as NodoEscena
const A = (x: LinkObject) => x as unknown as AristaEscena
const DISTANCIA: Record<string, number> = { parte: 78, remite: 80, exige: 70, autoria: 64, abierta: 150, resuelta: 150, recien: 150 }
/** Desplazamiento de entrada fijo por id: la misma iteración da siempre la misma disposición. */
function azar(id: string, semilla: number): number {
  let h = 2166136261 ^ semilla
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619)
  return ((h >>> 0) % 1000) / 1000
}
const CORRIDAS = [0, -0.16, 0.14, -0.3, 0.24]
const chocan = (a: Caja, b: Caja) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1
const dentro = (c: Caja, l: Caja) => c.x0 >= l.x0 && c.x1 <= l.x1 && c.y0 >= l.y0 && c.y1 <= l.y1
function tocaNodo(c: Caja, o: Obstaculo): boolean {
  const px = Math.max(c.x0, Math.min(o.x, c.x1)), py = Math.max(c.y0, Math.min(o.y, c.y1))
  return Math.hypot(px - o.x, py - o.y) < o.r
}
const OBSERVACION = { abierta: 1, resuelta: 1, recien: 1 }
const LADOS: Lado[] = ['der', 'izq', 'abajo', 'arriba']
const MAX_ETIQUETA = 30
const esDoc = (n: NodoEscena) => n.forma === 'doc' || n.forma === 'rca'
/** Anexos y normas sueltos se rotulan solo de cerca (zoom 1,6 o más) o como vecinos de lo que señala el puntero. */
const deDetalle = (n: NodoEscena) => (n.forma === 'anexo' || n.forma === 'norma') && !n.id.startsWith('grupo:')
/** Radio hasta donde empieza la etiqueta: el compromiso es un rectángulo de 28 y la RCA lleva su aro doble. */
const radioRotulo = (n: NodoEscena) => (n.forma === 'compromiso' ? 14 : n.forma === 'rca' ? n.r + 7 : n.r)
const extremo = (x: string | NodoEscena) => (typeof x === 'string' ? x : x.id)

type Caja2 = { x0: number; x1: number; y0: number; y1: number }

/** Colisión de cajas: cada nodo ocupa su radio más su etiqueta (a la derecha, en píxeles a zoom 1). Empuja por el eje de
    menor solape, así las etiquetas se apilan en vez de montarse. */
function colision(caja: (n: NodoEscena) => Caja2) {
  let nodos: (NodoEscena & { vx?: number; vy?: number })[] = []
  const f = (alpha: number) => {
    // como forceCollide, no se apaga con alpha: el solape se corrige aunque la simulación ya esté fría
    const cs = nodos.map((n) => (n.x == null || n.y == null ? null : caja(n)))
    for (let i = 0; i < nodos.length; i++) {
      const a = cs[i]
      if (!a) continue
      for (let j = i + 1; j < nodos.length; j++) {
        const b = cs[j]
        if (!b) continue
        const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)
        if (ox <= 0 || oy <= 0) continue
        const na = nodos[i]!, nb = nodos[j]!
        const k = 0.5 + Math.min(alpha, 0.3)
        if (oy < ox) {
          const s = (na.y ?? 0) < (nb.y ?? 0) || ((na.y ?? 0) === (nb.y ?? 0) && i < j) ? -1 : 1
          na.vy = (na.vy ?? 0) + s * oy * k; nb.vy = (nb.vy ?? 0) - s * oy * k
        } else {
          const s = (na.x ?? 0) < (nb.x ?? 0) ? -1 : 1
          na.vx = (na.vx ?? 0) + s * ox * k; nb.vx = (nb.vx ?? 0) - s * ox * k
        }
      }
    }
  }
  f.initialize = (ns: NodoEscena[]) => { nodos = ns }
  return f
}

/** Atracción suave al centro: los nodos sueltos no se van de la mesa. Más fuerte en el eje corto del lienzo, así la
    disposición toma la forma del panel (alta en 1440, ancha en 390) y el encuadre no deja media mesa vacía. */
function gravedad(proporcion: () => number) {
  let nodos: NodoEscena[] = []
  const f = (alpha: number) => {
    const p = proporcion(), gx = 0.04 * Math.max(1, p), gy = 0.04 * Math.max(1, 1 / p)
    for (const n of nodos as (NodoEscena & { vx?: number; vy?: number })[]) {
      if (n.x == null || n.y == null) continue
      n.vx = (n.vx ?? 0) - n.x * gx * alpha
      n.vy = (n.vy ?? 0) - n.y * gy * alpha
    }
  }
  f.initialize = (ns: NodoEscena[]) => { nodos = ns }
  return f
}

/** `conflicto`: en 390 el encuadre va a las observaciones y sus objetos, y solo esos se rotulan (DESIGN.md 12.4). */
export interface OpcionesEvaluacion { reducido: boolean; escalaEtiquetas: number; conflicto?: boolean }

export class EscenaEvaluacion {
  private g: ForceGraphInstance | null = null
  private el: HTMLElement | null = null
  private obs: ResizeObserver | null = null
  private pal!: PaletaEvaluacion
  private nodos = new Map<string, NodoEscena>()
  private aristas: AristaEscena[] = []
  private tocado = false
  private ultimoEncuadre = 0
  private puntero: string | null = null
  /** Zoom del último cuadro: la colisión mide las etiquetas a este zoom (acotado para no realimentar el encuadre). */
  private k = 1
  /** Ancho en píxeles de cada etiqueta (fuente de pantalla), medido al entrar el modelo. */
  private anchos = new Map<string, number>()
  private medidor: CanvasRenderingContext2D | null = null
  velocidad = 1

  constructor(private o: OpcionesEvaluacion) {}

  montar(el: HTMLElement): void {
    this.el = el
    this.refrescarPaleta()
    const g = ForceGraph()(el)
      .backgroundColor('rgba(0,0,0,0)').autoPauseRedraw(false).minZoom(0.3).maxZoom(6)
      .cooldownTime(4000).d3AlphaDecay(0.035).d3VelocityDecay(0.35).nodeId('id')
      .nodeCanvasObject((n, ctx, k) => pintarNodoEvaluacion(ctx, N(n), k, this.pal, performance.now(), this.velocidad, this.o.reducido))
      .nodePointerAreaPaint((n, color, ctx) => { const m = N(n); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(m.x ?? 0, m.y ?? 0, m.r + 4, 0, Math.PI * 2); ctx.fill() })
      .nodeLabel((n) => N(n).etiqueta)
      .onNodeHover((n) => { this.puntero = n ? N(n).id : null })
      .linkCanvasObjectMode(() => 'replace')
      .linkCanvasObject((l, ctx, k) => pintarArista(ctx, A(l), k, this.pal, performance.now(), this.velocidad, this.o.reducido))
      .onRenderFramePost((ctx, k) => this.rotulos(ctx, k))
      .onEngineTick(() => { if (!this.tocado && performance.now() - this.ultimoEncuadre > 450) { this.ultimoEncuadre = performance.now(); this.encuadrar(400) } })
      .onEngineStop(() => { if (!this.tocado) this.encuadrar(400) })
    g.d3Force('center', null)
    g.d3Force('charge')?.strength(-200).distanceMax(360)
    g.d3Force('gravedad', gravedad(() => this.proporcion()) as never)
    g.d3Force('colision', colision((n) => this.cajaColision(n)) as never)
    // en 390 las observaciones van más cortas: el encuadre del conflicto queda a zoom cercano a 1 y la colisión de cajas
    // (radio más etiqueta) es la que deja el espacio de los rótulos
    const corta = this.o.conflicto ? 0.6 : 1
    g.d3Force('link')?.distance((l: AristaEscena) => (DISTANCIA[l.estilo] ?? 60) * (l.estilo in OBSERVACION ? corta : 1)).strength(0.5)
    el.addEventListener('wheel', this.marcarTocado, { passive: true })
    el.addEventListener('pointerdown', this.marcarTocado)
    this.g = g
    this.obs = new ResizeObserver(() => { if (this.el && this.g) this.g.width(this.el.clientWidth).height(this.el.clientHeight) })
    this.obs.observe(el)
  }

  destruir(): void {
    if (!this.g) return
    this.obs?.disconnect()
    this.el?.removeEventListener('wheel', this.marcarTocado)
    this.el?.removeEventListener('pointerdown', this.marcarTocado)
    this.g.pauseAnimation()
    this.g.d3Force('link')?.links([])
    this.g.graphData({ nodes: [], links: [] })
    this.g._destructor()
    this.el?.replaceChildren()
    this.g = null
  }

  private marcarTocado = () => { this.tocado = true }

  refrescarPaleta(): void {
    if (!this.el) return
    const cs = getComputedStyle(this.el)
    this.pal = { ...leerPaleta(this.el), verificada: cs.getPropertyValue('--verificada').trim(),
      bosque: cs.getPropertyValue('--m-bosque').trim(), cauce: cs.getPropertyValue('--m-cauce').trim() }
  }

  /** Lleva la escena al modelo del instante. `animar`: lo nuevo entra con aros; si no, aparece de una vez. */
  actualizar(m: ModeloEvaluacion, animar: boolean): void {
    if (!this.g) return
    const ahora = performance.now()
    const vivos = new Set(m.nodos.map((n) => n.id))
    let nodosCambiaron = false
    for (const id of [...this.nodos.keys()]) if (!vivos.has(id)) { this.nodos.delete(id); nodosCambiaron = true }
    const previas = new Map(this.aristas.map((a) => [a.id, a]))
    for (const n of m.nodos) {
      const x = this.nodos.get(n.id)
      if (x) { Object.assign(x, n); continue }
      nodosCambiaron = true
      const cerca = this.vecinoUbicado(n.id, m)
      this.nodos.set(n.id, { ...n, nace: animar ? ahora : null, destello: null,
        x: (cerca?.x ?? 0) + (azar(n.id, 1) - 0.5) * 40, y: (cerca?.y ?? 0) + (azar(n.id, 2) - 0.5) * 40 })
    }
    this.medir()
    const mismas = m.aristas.length === previas.size && m.aristas.every((a) => previas.has(a.id))
    for (const a of m.aristas) {
      const antes = previas.get(a.id)
      if (animar && a.estilo === 'abierta' && (!antes || antes.estilo !== 'abierta')) { const t = this.nodos.get(a.a); if (t) t.destello = ahora }
    }
    if (mismas && !nodosCambiaron) {
      // solo cambian estilos (una observación se resuelve): sin recalentar la disposición
      for (const a of m.aristas) Object.assign(previas.get(a.id)!, { estilo: a.estilo, texto: a.texto, color: a.color })
      return
    }
    this.aristas = m.aristas.map((a) => {
      const antes = previas.get(a.id)
      return { ...a, source: a.de, target: a.a, nace: !antes && animar ? ahora : antes?.nace ?? null }
    })
    this.g.graphData({ nodes: [...this.nodos.values()] as unknown as NodeObject[], links: this.aristas as unknown as LinkObject[] })
  }

  private vecinoUbicado(id: string, m: ModeloEvaluacion): NodoEscena | undefined {
    for (const a of m.aristas) {
      const otro = a.de === id ? a.a : a.a === id ? a.de : null
      const n = otro ? this.nodos.get(otro) : undefined
      if (n?.x != null) return n
    }
    return undefined
  }

  /** Alto útil sobre ancho útil del lienzo (sin márgenes). */
  private proporcion(): number {
    if (!this.el || !this.el.clientWidth) return 1
    const { arriba, abajo, lados } = this.margenes()
    return Math.max(this.el.clientHeight - arriba - abajo, 1) / Math.max(this.el.clientWidth - 2 * lados, 1)
  }

  /** Márgenes en píxeles: arriba, el rótulo "Grafo" (y en 390 la muestra); abajo, la leyenda si se ve. */
  private margenes(): { arriba: number; abajo: number; lados: number } {
    const leyenda = this.el?.parentElement?.querySelector<HTMLElement>('[aria-label="Leyenda del grafo de la evaluación"]')
    const alto = leyenda && leyenda.offsetParent ? leyenda.offsetHeight + 24 : 12
    return { arriba: 56, abajo: alto, lados: 16 }
  }

  /** Encuadre con márgenes desiguales; en 390 (`conflicto`) solo las observaciones y sus objetos (DESIGN.md 12.4). */
  encuadrar(ms = 600): void {
    if (!this.g || !this.el || !this.nodos.size) return
    const foco = this.o.conflicto ? this.enConflicto() : null
    const ns = [...this.nodos.values()].filter((n) => n.x != null && n.y != null && (!foco || foco.has(n.id)))
    if (!ns.length) return
    const x0 = Math.min(...ns.map((n) => n.x! - n.r)), x1 = Math.max(...ns.map((n) => n.x! + n.r))
    const y0 = Math.min(...ns.map((n) => n.y! - n.r)), y1 = Math.max(...ns.map((n) => n.y! + n.r))
    // los márgenes más media línea de rótulo arriba y abajo, para que la etiqueta del nodo del borde quepa a su lado
    const m = this.margenes(), aire = 10 * this.o.escalaEtiquetas
    const arriba = m.arriba + aire, abajo = m.abajo + aire, lados = m.lados + aire
    const w = this.el.clientWidth, h = this.el.clientHeight
    const z = Math.min(Math.max(Math.min((w - 2 * lados) / Math.max(x1 - x0, 1), (h - arriba - abajo) / Math.max(y1 - y0, 1)), 0.3), 2.4)
    const t = this.o.reducido ? 0 : ms
    this.g.zoom(z, t)
    this.g.centerAt((x0 + x1) / 2, (y0 + y1) / 2 - (arriba - abajo) / 2 / z, t)
  }

  /** Lo que está en conflicto ahora: las observaciones abiertas y la recién resuelta, con sus organismos y objetos. Las
      ya resueltas quedan fuera (en 390 no caben todas). Vacío si no hay ninguna (al cierre se ve todo). */
  private enConflicto(): Set<string> | null {
    const ids = new Set<string>()
    for (const a of this.aristas) if (a.estilo === 'abierta' || a.estilo === 'recien') { ids.add(extremo(a.source)); ids.add(extremo(a.target)) }
    return ids.size > 1 ? ids : null
  }
  acercar(f: number): void { if (this.g) { this.tocado = true; this.g.zoom(this.g.zoom() * f, this.o.reducido ? 0 : 250) } }
  soltarCamara(): void { this.tocado = false; this.encuadrar() }
  pausar(si: boolean): void { if (si) this.g?.pauseAnimation(); else this.g?.resumeAnimation() }
  cuenta(): { nodos: number; aristas: number } { return { nodos: this.nodos.size, aristas: this.aristas.length } }

  private texto(n: NodoEscena): string { return recortarEtiqueta(n.etiqueta, MAX_ETIQUETA) }
  private tipo(n: NodoEscena): 'doc' | 'nodo' { return esDoc(n) ? 'doc' : 'nodo' }

  private medir(): void {
    if (!this.medidor) this.medidor = document.createElement('canvas').getContext('2d')
    const c = this.medidor
    if (!c || !this.pal) return
    for (const n of this.nodos.values()) {
      if (n.forma === 'org') continue
      c.font = fuenteRotulo(this.tipo(n), this.o.escalaEtiquetas, this.pal)
      this.anchos.set(n.id, c.measureText(this.texto(n)).width)
    }
  }

  /** Caja de colisión: radio del nodo más su etiqueta a la derecha, al zoom actual acotado entre 0,8 y 1,5; anexos y
      normas sueltos, solo su radio. */
  private cajaColision(n: NodoEscena): Caja2 {
    const z = Math.min(Math.max(this.k, 0.8), 1.5)
    const x = n.x ?? 0, y = n.y ?? 0, r = radioRotulo(n) + 3
    const ancho = n.forma === 'org' || deDetalle(n) ? 0 : ((this.anchos.get(n.id) ?? 0) + 8) / z
    const alto = Math.max(r, ((esDoc(n) ? 12.5 : 11) * this.o.escalaEtiquetas * 1.3) / 2 / z + 2)
    return { x0: x - r, x1: x + r + ancho, y0: y - alto, y1: y + alto }
  }

  /** Rótulos sin choques (etiquetas.ts, DESIGN.md 4.4): observaciones, documentos y objetos observados siempre; obras,
      línea de base y grupos si caben; anexos y normas sueltos con zoom de 1,6 o más o vecinos del puntero. */
  private rotulos(ctx: CanvasRenderingContext2D, k: number): void {
    if (!this.g || !this.el) return
    this.k = k
    const { arriba, abajo, lados } = this.margenes()
    const a = this.g.screen2GraphCoords(lados, arriba), b = this.g.screen2GraphCoords(this.el.clientWidth - lados, this.el.clientHeight - abajo)
    const limites = { x0: a.x, y0: a.y, x1: b.x, y1: b.y }
    const enVista = (x: number, y: number) => x >= limites.x0 && x <= limites.x1 && y >= limites.y0 && y <= limites.y1
    const conflicto = this.o.conflicto ? this.enConflicto() : null
    // objetos observados: con la observación abierta o recién resuelta su rótulo va siempre; resuelta, si cabe sin montarse
    const observados = new Map<string, number>()
    for (const e of this.aristas) {
      const p = e.estilo === 'abierta' || e.estilo === 'recien' ? 92 : e.estilo === 'resuelta' ? 88 : 0
      if (p > (observados.get(extremo(e.target)) ?? 0)) observados.set(extremo(e.target), p)
    }
    const vecinos = new Set<string>()
    if (this.puntero) for (const e of this.aristas) {
      const de = extremo(e.source), hasta = extremo(e.target)
      if (de === this.puntero) vecinos.add(hasta); else if (hasta === this.puntero) vecinos.add(de)
    }
    const escala = this.o.escalaEtiquetas, alto = (px: number) => (px * escala * 1.3) / k
    type Rotulo = Candidata & { texto: string; fuente: string; color: string }
    const candidatas: Rotulo[] = []
    const obstaculos: Obstaculo[] = [...this.nodos.values()].map((n) => ({ id: n.id, x: n.x ?? 0, y: n.y ?? 0, r: radioRotulo(n) + 1.5 }))
    // los N.º primero (abiertas antes que resueltas): cada uno prueba su lugar, luego se corre por su arista y prueba
    // sus lados; ya ubicados, entran a ubicarEtiquetas como fijos para que nada se les monte
    const sep = 5 / k, puestas: Caja[] = []
    const conTexto = this.aristas.filter((e) => e.texto).sort((a, b) => Number(a.estilo !== 'abierta') - Number(b.estilo !== 'abierta'))
    for (const e of conTexto) {
      const fuente = fuenteRotulo('arista', escala, this.pal, k)
      ctx.font = fuente
      const ancho = ctx.measureText(e.texto!).width
      let fija: { q: { x: number; y: number; r: number }; lado: Lado; caja: Caja } | null = null
      // primero un lugar libre de rótulos y de nodos; si no hay, uno que al menos no pise otro N.º
      for (const libreDeNodos of [true, false]) {
        for (const corrida of CORRIDAS) {
          const q = anclaRotuloArista(e, corrida)
          if (!q) break
          const c = { id: '', x: q.x, y: q.y, r: q.r, ancho, alto: alto(10.5), prioridad: 0, lados: LADOS }
          for (const lado of LADOS) {
            const caja = cajaEn(c, lado, sep)
            if (!dentro(caja, limites) || puestas.some((p) => chocan(p, caja)) || (libreDeNodos && obstaculos.some((o) => tocaNodo(caja, o)))) continue
            fija = { q, lado, caja }; break
          }
          if (fija) break
        }
        if (fija) break
      }
      if (!fija) {
        const q = anclaRotuloArista(e)
        if (!q || !enVista(q.x, q.y)) continue
        fija = { q, lado: 'der', caja: cajaEn({ id: '', x: q.x, y: q.y, r: q.r, ancho, alto: alto(10.5), prioridad: 0, lados: LADOS }, 'der', sep) }
      }
      puestas.push(fija.caja)
      candidatas.push({ id: `arista:${e.id}`, x: fija.q.x, y: fija.q.y, r: fija.q.r, ancho, alto: alto(10.5), prioridad: 1000,
        lados: [fija.lado], forzada: true, texto: e.texto!, fuente, color: e.estilo === 'abierta' ? this.pal.hallazgo : this.pal.verificada })
    }
    for (const n of this.nodos.values()) {
      if (n.forma === 'org' || n.x == null || n.y == null) continue
      const apuntado = n.id === this.puntero, vecino = vecinos.has(n.id)
      let prioridad: number
      // en 390 nada se monta: lo del conflicto va primero y, si no cabe, cede; los documentos fuera de él, solo si caben
      if (apuntado) prioridad = 100
      else if (conflicto) prioridad = conflicto.has(n.id) ? 89 : esDoc(n) ? 60 : vecino ? 70 : 0
      else if (esDoc(n)) prioridad = 96
      else if (observados.has(n.id)) prioridad = observados.get(n.id)!
      else if (vecino) prioridad = 70
      else if (deDetalle(n)) { if (k < 1.6) continue; prioridad = 20 }
      else prioridad = n.id.startsWith('grupo:') ? 40 : 50
      if (prioridad <= 0) continue
      const texto = apuntado ? n.etiqueta : this.texto(n)
      const fuente = fuenteRotulo(this.tipo(n), escala, this.pal, k)
      ctx.font = fuente
      candidatas.push({ id: n.id, x: n.x, y: n.y, r: radioRotulo(n), ancho: ctx.measureText(texto).width, alto: alto(esDoc(n) ? 12.5 : 11),
        prioridad, lados: LADOS, forzada: prioridad >= 88 && !conflicto && enVista(n.x, n.y), texto, fuente,
        color: n.forma === 'norma' ? this.pal.tinta2 : this.pal.tinta })
    }
    for (const u of ubicarEtiquetas(candidatas, obstaculos, sep, limites)) {
      const c = candidatas.find((x) => x.id === u.id)!
      pintarRotulo(ctx, c.texto, u.caja, u.lado, k, this.pal, c.fuente, c.color)
    }
  }
}
