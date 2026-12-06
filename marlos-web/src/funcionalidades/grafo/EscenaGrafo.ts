/* Escena del grafo: force-graph imperativo con montar y destruir. La clase solo orquesta; el dibujo vive en
   pintar.ts y burbujas.ts, la disposición en disposicion.ts. */
import ForceGraph, { type ForceGraphInstance, type LinkObject, type NodeObject } from 'force-graph'
import type { EnlaceApi, NodoApi } from '../../api/tipos'
import { nombreCorto } from '../../dominio/documentos'
import { Burbujas } from './burbujas'
import { asignarAnclas, distanciaEnlace, fuerzaAncla, fuerzaEnlace, posicionRecordada, recordarPosiciones } from './disposicion'
import { idDe, radioNodo, type EnlaceGrafo, type NodoGrafo } from './modelo'
import { areaEnlace, DUR_AROS, DUR_ENLACE, pintarEnlace, pintarEtiqueta, pintarNodo } from './pintar'
import { leerPaleta, type Paleta } from './paleta'
import { textoEnlace, textoNodo } from './textos'

export interface OpcionesEscena {
  proyecto: string
  reducido: boolean
  alElegirDoc: (doc: string) => void
}

const N = (x: NodeObject) => x as unknown as NodoGrafo
const L = (x: LinkObject) => x as unknown as EnlaceGrafo

export class EscenaGrafo {
  private g: ForceGraphInstance | null = null
  private el: HTMLElement | null = null
  private obs: ResizeObserver | null = null
  private pal!: Paleta
  private nodos = new Map<string, NodoGrafo>()
  private enlaces: EnlaceGrafo[] = []
  private k = 1
  private encuadrado = false
  private tocado = false
  readonly burbujas: Burbujas
  resaltado: string | null = null
  private vecinos = new Set<string>()
  foco: string | null = null
  private hover: string | null = null
  modoRevision = false
  recientes = false
  pausado = false

  constructor(private o: OpcionesEscena) {
    this.burbujas = new Burbujas({
      nodo: (id) => this.nodos.get(id), nodos: () => [...this.nodos.values()],
      borde: (x, y) => this.bordeCercano(x, y),
      visible: (x, y) => this.esVisible(x, y),
    })
  }

  montar(el: HTMLElement): void {
    this.el = el
    this.pal = leerPaleta(el)
    const g = ForceGraph()(el)
      .backgroundColor('rgba(0,0,0,0)')
      .autoPauseRedraw(false)
      .minZoom(0.2).maxZoom(8)
      .cooldownTime(5000).d3AlphaDecay(0.03).d3VelocityDecay(0.35)
      .nodeId('id')
      .nodeCanvasObject((n, ctx, k) => this.pintarNodo(N(n), ctx, k))
      .nodePointerAreaPaint((n, color, ctx) => { const m = N(n); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(m.x ?? 0, m.y ?? 0, m.r + 4, 0, Math.PI * 2); ctx.fill() })
      .nodeLabel((n) => textoNodo(N(n), this.enlaces))
      .linkCanvasObjectMode(() => 'replace')
      .linkCanvasObject((l, ctx, k) => this.pintarEnlace(L(l), ctx, k))
      .linkPointerAreaPaint((l, color, ctx, k) => areaEnlace(ctx, L(l), color, k))
      .linkLabel((l) => textoEnlace(L(l), this.nodos))
      .onNodeClick((n) => this.o.alElegirDoc(N(n).id))
      .onNodeHover((n) => { this.hover = n ? N(n).id : null; if (this.el) this.el.style.cursor = n ? 'pointer' : '' })
      .onZoom((t) => { this.k = t.k })
      .onRenderFramePost((ctx, k) => this.pintarEncima(ctx, k))
      .onEngineStop(() => { if (!this.tocado) this.encuadrar(400) })
    g.d3Force('center', null)
    g.d3Force('charge')?.strength(-150)
    g.d3Force('ancla', fuerzaAncla() as never)
    const enlace = g.d3Force('link')
    enlace?.distance((l: EnlaceGrafo) => distanciaEnlace(l)).strength((l: EnlaceGrafo) => fuerzaEnlace(l))
    el.addEventListener('wheel', this.marcarTocado, { passive: true })
    el.addEventListener('pointerdown', this.marcarTocado)
    this.g = g
    this.obs = new ResizeObserver(() => this.ajustarTamano())
    this.obs.observe(el)
    this.ajustarTamano()
  }

  destruir(): void {
    if (!this.g) return
    recordarPosiciones(this.o.proyecto, [...this.nodos.values()])
    this.obs?.disconnect()
    this.el?.removeEventListener('wheel', this.marcarTocado)
    this.el?.removeEventListener('pointerdown', this.marcarTocado)
    this.g.pauseAnimation()
    // vacía aristas y datos antes de destruir: si la simulación se reinicia con nodos vacíos y aún tiene las aristas
    // viejas, d3 lanza "node not found" en una actualización diferida de force-graph
    this.g.d3Force('link')?.links([])
    this.g.graphData({ nodes: [], links: [] })
    this.g._destructor()
    this.el?.replaceChildren()
    this.g = null
  }

  private marcarTocado = () => { this.tocado = true }

  private ajustarTamano(): void {
    if (!this.g || !this.el) return
    this.g.width(this.el.clientWidth).height(this.el.clientHeight)
  }

  refrescarPaleta(): void { if (this.el) this.pal = leerPaleta(this.el) }

  /** Agrega documentos y relaciones; con `animar`, entran con su coreografía. */
  agregar(nodos: NodoApi[], enlaces: EnlaceApi[], animar: boolean): void {
    const ahora = performance.now()
    let cambios = false
    for (const n of nodos) {
      if (this.nodos.has(n.id)) continue
      const p = posicionRecordada(this.o.proyecto, n.id)
      this.nodos.set(n.id, { ...n, nombre: nombreCorto(n), r: radioNodo(n), anclaX: 0, anclaY: 0, nace: animar ? ahora : null,
        ...(p ? { x: p.x, y: p.y } : {}) })
      cambios = true
    }
    for (const e of enlaces) {
      if (!this.nodos.has(e.s) || !this.nodos.has(e.t)) continue
      this.enlaces.push({ source: e.s, target: e.t, verbo: e.verbo, motivo: e.motivo, nace: animar ? ahora : null, orden: this.enlaces.length })
      cambios = true
    }
    if (!cambios || !this.g) return
    const lista = [...this.nodos.values()]
    asignarAnclas(lista, this.enlaces)
    for (const n of lista) if (n.x == null) { n.x = n.anclaX + (Math.random() - 0.5) * 20; n.y = n.anclaY + (Math.random() - 0.5) * 20 }
    const recordado = lista.every((n) => posicionRecordada(this.o.proyecto, n.id))
    // sin animación, el grafo llega ya asentado; con posiciones recordadas no se mueve
    this.g.warmupTicks(animar || recordado ? 0 : 160).cooldownTicks(recordado && !animar ? 0 : Infinity)
    this.g.graphData({ nodes: lista as unknown as NodeObject[], links: this.enlaces as unknown as LinkObject[] })
    if (!this.encuadrado) {
      this.encuadrado = true
      this.ajustarTamano()
      requestAnimationFrame(() => requestAnimationFrame(() => { if (!this.tocado) this.encuadrar(0) }))
    }
  }

  nodo(id: string): NodoGrafo | undefined { return this.nodos.get(id) }
  zoomActual(): number { return this.k }
  todos(): NodoGrafo[] { return [...this.nodos.values()] }

  resaltar(doc: string | null): void {
    this.resaltado = doc
    this.vecinos = new Set()
    if (doc) for (const e of this.enlaces) {
      const s = idDe(e.source), t = idDe(e.target)
      if (s === doc) this.vecinos.add(t)
      if (t === doc) this.vecinos.add(s)
    }
  }

  encuadrar(ms = 600): void {
    if (this.g && this.nodos.size) this.g.zoomToFit(this.o.reducido ? 0 : ms, 48)
  }

  encuadrarDocs(docs: string[], ms = 600): void {
    const set = new Set(docs)
    if (this.g && docs.length) this.g.zoomToFit(this.o.reducido ? 0 : ms, 70, (n) => set.has(N(n).id))
  }

  /** Centra el documento; `tapadoDerecha` son los px de pantalla que cubre el lector a la derecha. */
  centrarEn(doc: string, zoom = 1.6, tapadoDerecha = 0): void {
    const n = this.nodos.get(doc)
    if (!this.g || !n) return
    this.tocado = true // la cámara la pidió el usuario: el encuadre automático no la pisa
    const ms = this.o.reducido ? 0 : 600
    const k = Math.max(Math.min(this.k, zoom), 0.5)
    const ancho = this.el?.clientWidth ?? 0
    const tapado = ancho > 720 ? Math.min(tapadoDerecha, ancho * 0.6) : 0
    this.g.centerAt((n.x ?? 0) + tapado / 2 / k, n.y, ms)
    this.g.zoom(k, ms)
  }

  acercar(f: number): void { if (this.g) { this.tocado = true; this.g.zoom(this.k * f, this.o.reducido ? 0 : 250) } }

  pausar(si: boolean): void {
    this.pausado = si
    if (!this.g) return
    if (si) this.g.pauseAnimation()
    else this.g.resumeAnimation()
  }

  reavivar(): void { this.g?.d3ReheatSimulation() }

  /** Coordenadas de pantalla (para teclado y anuncios). */
  aPantalla(n: NodoGrafo): { x: number; y: number } {
    return this.g ? this.g.graph2ScreenCoords(n.x ?? 0, n.y ?? 0) : { x: 0, y: 0 }
  }

  relaciones(doc: string): EnlaceGrafo[] {
    return this.enlaces.filter((e) => idDe(e.source) === doc || idDe(e.target) === doc)
  }

  private esVisible(x: number, y: number): boolean {
    if (!this.g || !this.el) return true
    const p = this.g.graph2ScreenCoords(x, y)
    return p.x > 30 && p.y > 30 && p.x < this.el.clientWidth - 30 && p.y < this.el.clientHeight - 30
  }

  private bordeCercano(x: number, y: number): { x: number; y: number } {
    if (!this.g || !this.el) return { x, y }
    const p = this.g.graph2ScreenCoords(x, y)
    const w = this.el.clientWidth, h = this.el.clientHeight
    const d = [p.x, w - p.x, p.y, h - p.y]
    const m = Math.min(...d)
    const s = m === d[0] ? { x: 0, y: p.y } : m === d[1] ? { x: w, y: p.y } : m === d[2] ? { x: p.x, y: 0 } : { x: p.x, y: h }
    return this.g.screen2GraphCoords(s.x, s.y)
  }

  private opacidadNodo(id: string): number {
    if (this.resaltado && id !== this.resaltado && !this.vecinos.has(id)) return 0.28
    return 1
  }

  private pintarNodo(n: NodoGrafo, ctx: CanvasRenderingContext2D, k: number): void {
    pintarNodo(ctx, n, k, this.pal, { ahora: performance.now(), opacidad: this.opacidadNodo(n.id), resaltado: n.id === this.resaltado,
      foco: n.id === this.foco, reducido: this.o.reducido })
  }

  private pintarEnlace(e: EnlaceGrafo, ctx: CanvasRenderingContext2D, k: number): void {
    const s = idDe(e.source), t = idDe(e.target)
    const toca = !!this.resaltado && (s === this.resaltado || t === this.resaltado)
    let op = this.resaltado && !toca ? 0.18 : 1
    if (this.modoRevision && !toca) op *= 0.5
    const reciente = this.recientes && e.orden >= this.enlaces.length - 3
    pintarEnlace(ctx, e, k, this.pal, { ahora: performance.now(), opacidad: op, tocaResaltado: toca, reciente, reducido: this.o.reducido })
  }

  private etiquetaVisible(n: NodoGrafo, k: number, leidos: Set<string>): boolean {
    if (n.id === this.resaltado || n.id === this.foco || n.id === this.hover || leidos.has(n.id)) return true
    if (n.faltante) return k >= 1.4
    if (n.tipo === 'capitulo') return true
    if (n.tipo === 'anexo') return !n.portada && k >= 1
    if (n.tipo === 'apendice') return k >= 2
    return false
  }

  private pintarEncima(ctx: CanvasRenderingContext2D, k: number): void {
    const ahora = performance.now()
    const leidos = this.burbujas.docsLeidos()
    const ancho = this.el?.clientWidth ?? 0
    for (const n of this.nodos.values()) {
      if (!this.etiquetaVisible(n, k, leidos)) continue
      const op = this.opacidadNodo(n.id)
      if (op < 0.5 && n.id !== this.foco) continue
      const izq = this.g ? this.g.graph2ScreenCoords(n.x ?? 0, n.y ?? 0).x > ancho * 0.85 : false
      const t = n.nace == null || this.o.reducido ? 1 : Math.min((ahora - n.nace) / DUR_AROS, 1)
      pintarEtiqueta(ctx, n, n.faltante ? `${n.nombre} falta` : n.nombre, k, this.pal, izq, op * t)
    }
    this.burbujas.pintar(ctx, k, this.pal, ahora, this.o.reducido, this.pausado)
  }

  /** Cuánto falta para que terminen las entradas (para saber si hay que seguir pintando). */
  animando(): boolean {
    const ahora = performance.now()
    return this.burbujas.hayMovimiento(ahora) || this.enlaces.some((e) => e.nace != null && ahora - e.nace < DUR_ENLACE)
  }
}
