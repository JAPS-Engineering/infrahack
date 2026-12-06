/* Escena del grafo de la evaluación: una instancia de force-graph con montar y destruir. Recibe el modelo de cada
   instante; al avanzar, lo nuevo entra con su coreografía; al retroceder o saltar, cambia sin animar. */
import ForceGraph, { type ForceGraphInstance, type LinkObject, type NodeObject } from 'force-graph'
import { leerPaleta } from '../grafo/paleta'
import type { ModeloEvaluacion } from './modeloEvaluacion'
import { pintarArista, rotuloArista, rotuloNodo } from './pintarAristas'
import { pintarNodoEvaluacion, type AristaEscena, type NodoEscena, type PaletaEvaluacion } from './pintarEvaluacion'

const N = (x: NodeObject) => x as unknown as NodoEscena
const A = (x: LinkObject) => x as unknown as AristaEscena
const DISTANCIA: Record<string, number> = { parte: 78, remite: 80, exige: 70, autoria: 64, abierta: 110, resuelta: 110, recien: 110 }

/** Atracción suave al centro: los nodos sueltos (un rodal que solo nombra una respuesta) no se van de la mesa. */
function gravedad() {
  let nodos: NodoEscena[] = []
  const f = (alpha: number) => {
    for (const n of nodos as (NodoEscena & { vx?: number; vy?: number })[]) {
      if (n.x == null || n.y == null) continue
      n.vx = (n.vx ?? 0) - n.x * 0.04 * alpha
      n.vy = (n.vy ?? 0) - n.y * 0.04 * alpha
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
      .linkCanvasObjectMode(() => 'replace')
      .linkCanvasObject((l, ctx, k) => pintarArista(ctx, A(l), k, this.pal, performance.now(), this.velocidad, this.o.reducido))
      .onRenderFramePost((ctx, k) => this.rotulos(ctx, k))
      .onEngineTick(() => { if (!this.tocado && performance.now() - this.ultimoEncuadre > 450) { this.ultimoEncuadre = performance.now(); this.encuadrar(400) } })
      .onEngineStop(() => { if (!this.tocado) this.encuadrar(400) })
    g.d3Force('center', null)
    g.d3Force('charge')?.strength(-230).distanceMax(360)
    g.d3Force('gravedad', gravedad() as never)
    g.d3Force('link')?.distance((l: AristaEscena) => DISTANCIA[l.estilo] ?? 60).strength(0.5)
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
        x: (cerca?.x ?? 0) + (Math.random() - 0.5) * 40, y: (cerca?.y ?? 0) + (Math.random() - 0.5) * 40 })
    }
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

  encuadrar(ms = 600): void {
    if (!this.g || !this.nodos.size) return
    const foco = this.o.conflicto ? this.enConflicto() : null
    this.g.zoomToFit(this.o.reducido ? 0 : ms, 36, foco && foco.size > 1 ? (n) => foco.has((n as NodoEscena).id) : undefined)
  }

  private enConflicto(): Set<string> {
    const ids = new Set<string>()
    for (const a of this.aristas) if (a.estilo === 'abierta' || a.estilo === 'resuelta' || a.estilo === 'recien') {
      ids.add(typeof a.source === 'string' ? a.source : a.source.id); ids.add(typeof a.target === 'string' ? a.target : a.target.id)
    }
    return ids
  }
  acercar(f: number): void { if (this.g) { this.tocado = true; this.g.zoom(this.g.zoom() * f, this.o.reducido ? 0 : 250) } }
  soltarCamara(): void { this.tocado = false; this.encuadrar() }
  pausar(si: boolean): void { if (si) this.g?.pauseAnimation(); else this.g?.resumeAnimation() }
  cuenta(): { nodos: number; aristas: number } { return { nodos: this.nodos.size, aristas: this.aristas.length } }

  private rotulos(ctx: CanvasRenderingContext2D, k: number): void {
    const ancho = this.el?.clientWidth ?? 0
    for (const a of this.aristas) if (a.texto) rotuloArista(ctx, a, k, this.pal, this.o.escalaEtiquetas)
    const conflicto = this.o.conflicto ? this.enConflicto() : new Set<string>()
    const observados = new Set(this.aristas.filter((a) => a.texto || a.estilo === 'resuelta').map((a) => (typeof a.target === 'string' ? a.target : a.target.id)))
    const orden = [...this.nodos.values()].sort((a, b) => Number(a.forma === 'doc' || a.forma === 'rca') - Number(b.forma === 'doc' || b.forma === 'rca'))
    for (const n of orden) {
      // las normas se rotulan con zoom de 1,4 o más, o si una observación las nombra (como los anexos en DESIGN.md 4.1)
      if (n.forma === 'norma' && k < 1.4 && !observados.has(n.id)) continue
      if (this.o.conflicto && !conflicto.has(n.id) && n.forma !== 'doc') continue
      const izq = this.g ? this.g.graph2ScreenCoords(n.x ?? 0, n.y ?? 0).x > ancho * 0.85 : false
      rotuloNodo(ctx, n, k, this.pal, izq, this.o.escalaEtiquetas)
    }
  }
}
