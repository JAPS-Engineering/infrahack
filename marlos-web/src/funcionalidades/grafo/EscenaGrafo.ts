/* Escena del grafo: force-graph imperativo con montar y destruir. La clase solo orquesta; el dibujo vive en
   pintar.ts y burbujas.ts, la disposición en disposicion.ts, la agrupación y el nivel de detalle en agrupacion.ts y la
   ubicación de etiquetas en etiquetas.ts (DESIGN.md 4.4). */
import ForceGraph, { type ForceGraphInstance, type LinkObject, type NodeObject } from 'force-graph'
import type { EnlaceApi, NodoApi, Verbo } from '../../api/tipos'
import { nombreCorto } from '../../dominio/documentos'
import { agrupar, CAPAS_INICIALES, fundirEnlaces, opacidadNivel } from './agrupacion'
import { Burbujas } from './burbujas'
import { asignarAnclas, fuerzaAncla, fuerzaColision, posicionRecordada, recordarPosiciones, type FaltantesRacimo } from './disposicion'
import { recortarEtiqueta, ubicarEtiquetas, type Candidata, type Lado, type Obstaculo } from './etiquetas'
import { idDe, radioCentro, radioDibujado, radioNodo, radioParte, type EnlaceGrafo, type NodoGrafo } from './modelo'
import { areaEnlace, DUR_AROS, DUR_ENLACE, fuenteEtiqueta, pintarEnlace, pintarEtiqueta, pintarNodo } from './pintar'
import { leerPaleta, type Paleta } from './paleta'
import { textoEnlace, textoNodo } from './textos'

export interface OpcionesEscena {
  proyecto: string
  reducido: boolean
  alElegirDoc: (doc: string) => void
}

/** Fracción del ancho de las etiquetas de capítulo que cuenta el encuadre general. */
const MEDIA_ETIQUETA = 0.5
/** Tope del acercamiento al elegir un racimo: deja contexto alrededor. */
const ZOOM_RACIMO = 2.4

const N = (x: NodeObject) => x as unknown as NodoGrafo
const L = (x: LinkObject) => x as unknown as EnlaceGrafo

interface EnlaceCrudo { e: EnlaceApi; nace: number | null }

export class EscenaGrafo {
  private g: ForceGraphInstance | null = null
  private el: HTMLElement | null = null
  private obs: ResizeObserver | null = null
  private pal!: Paleta
  private nodos = new Map<string, NodoGrafo>()
  private crudos: EnlaceCrudo[] = []
  private enlaces: EnlaceGrafo[] = []
  private faltantes: FaltantesRacimo[] = []
  private k = 1
  private encuadrado = false
  private tocado = false
  readonly burbujas: Burbujas
  resaltado: string | null = null
  private vecinos = new Set<string>()
  foco: string | null = null
  private hover: string | null = null
  private vecinosHover = new Set<string>()
  private capas: ReadonlySet<Verbo> = CAPAS_INICIALES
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
      .nodePointerAreaPaint((n, color, ctx, k) => { const m = N(n); ctx.fillStyle = color; ctx.beginPath(); ctx.arc(m.x ?? 0, m.y ?? 0, radioDibujado(m, k) + 4, 0, Math.PI * 2); ctx.fill() })
      .nodeLabel((n) => textoNodo(N(n), this.enlaces))
      .linkVisibility((l) => this.nivelEnlace(L(l)) > 0)
      .linkCanvasObjectMode(() => 'replace')
      .linkCanvasObject((l, ctx, k) => this.pintarEnlace(L(l), ctx, k))
      .linkPointerAreaPaint((l, color, ctx, k) => areaEnlace(ctx, L(l), color, k))
      .linkLabel((l) => textoEnlace(L(l), this.nodos))
      .onNodeClick((n) => this.elegir(N(n).id))
      .onNodeHover((n) => this.alPasar(n ? N(n).id : null))
      .onZoom((t) => { this.k = t.k })
      .onRenderFramePost((ctx, k) => this.pintarEncima(ctx, k))
      .onEngineStop(() => { if (!this.tocado) this.encuadrar(400) })
    // sin carga ni tirones de aristas: cada nodo vuelve a su ancla y la colisión los separa dentro del racimo
    g.d3Force('center', null)
    g.d3Force('charge', null)
    g.d3Force('ancla', fuerzaAncla() as never)
    g.d3Force('colision', fuerzaColision() as never)
    g.d3Force('link')?.strength(0)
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

  /** Capas de relaciones visibles en reposo; las de un documento resaltado o bajo el puntero se ven siempre. */
  fijarCapas(capas: ReadonlySet<Verbo>): void { this.capas = capas }

  /** Agrega documentos y relaciones; con `animar`, entran con su coreografía. */
  agregar(nodos: NodoApi[], enlaces: EnlaceApi[], animar: boolean): void {
    const ahora = performance.now()
    let cambios = false
    for (const n of nodos) {
      if (this.nodos.has(n.id)) continue
      const p = posicionRecordada(this.o.proyecto, n.id)
      this.nodos.set(n.id, { ...n, nombre: nombreCorto(n), r: radioNodo(n), anclaX: 0, anclaY: 0, nace: animar ? ahora : null,
        racimo: -1, papel: 'doc', ...(p ? { x: p.x, y: p.y } : {}) })
      cambios = true
    }
    for (const e of enlaces) {
      if (!this.nodos.has(e.s) || !this.nodos.has(e.t)) continue
      this.crudos.push({ e, nace: animar ? ahora : null })
      cambios = true
    }
    if (!cambios || !this.g) return
    this.reagrupar(animar ? ahora : null)
    const lista = [...this.nodos.values()]
    this.faltantes = asignarAnclas(lista)
    for (const n of lista) if (n.x == null) { n.x = n.anclaX + (Math.random() - 0.5) * 4; n.y = n.anclaY + (Math.random() - 0.5) * 4 }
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

  /** Partes bajo su capítulo, racimo de cada documento y aristas fundidas (DESIGN.md 4.4). */
  private reagrupar(ahora: number | null): void {
    const docs = [...this.nodos.values()].filter((n) => !n.virtual)
    const crudos = this.crudos.map((c) => c.e)
    const a = agrupar(docs, crudos)
    for (const n of docs) {
      const parte = a.partes.get(n.id)
      n.racimo = a.racimo.get(n.id) ?? -1
      n.papel = n.faltante ? 'faltante' : parte ? 'parte' : n.tipo === 'capitulo' ? 'centro' : 'doc'
      n.sigla = parte?.sigla
      n.nombre = parte?.nombre ?? nombreCorto(n)
      n.r = parte ? radioParte(n.paginas) : radioNodo(n)
    }
    for (const c of a.centros) {
      const previo = this.nodos.get(c.id)
      const partes = c.partes.map((id) => this.nodos.get(id)!).filter((p) => p.x != null)
      const centro: NodoGrafo = {
        id: c.id, titulo: `Capítulo ${c.capitulo}`, tipo: 'capitulo', capitulo: c.capitulo, anexo: null, apendice: null, rol: c.rol,
        paginas: c.paginas, faltante: false, portada: false, nombre: c.nombre, r: radioCentro(c.maxPaginas), anclaX: 0, anclaY: 0,
        nace: previo ? previo.nace : ahora, racimo: c.capitulo, papel: 'centro', virtual: true, partes: c.partes,
      }
      if (previo) Object.assign(previo, centro)
      else {
        const p = posicionRecordada(this.o.proyecto, c.id)
        if (p) { centro.x = p.x; centro.y = p.y }
        else if (partes.length) {
          centro.x = partes.reduce((s, q) => s + (q.x ?? 0), 0) / partes.length
          centro.y = partes.reduce((s, q) => s + (q.y ?? 0), 0) / partes.length
        }
        this.nodos.set(c.id, centro)
      }
    }
    const naceDe = new Map<number, number | null>(this.crudos.map((c, i) => [i, c.nace]))
    this.enlaces = fundirEnlaces(crudos).map((f) => ({
      source: f.s, target: f.t, verbo: f.verbo, motivo: f.motivos[0] ?? '', motivos: f.motivos, cuenta: f.cuenta, clave: f.clave,
      nace: naceDe.get(f.ultimo) ?? null, orden: f.ultimo,
    }))
    for (const c of a.centros) for (const id of c.partes) {
      this.enlaces.push({ source: id, target: c.id, verbo: 'parte_de', motivo: `Parte del capítulo ${c.capitulo}`,
        motivos: [`Parte del capítulo ${c.capitulo}`], cuenta: 1, clave: `parte|${id}`, nace: null, orden: -1, sintetica: true })
    }
  }

  nodo(id: string): NodoGrafo | undefined { return this.nodos.get(id) }
  zoomActual(): number { return this.k }
  todos(): NodoGrafo[] { return [...this.nodos.values()] }

  /** Clic o Enter: un documento abre el lector; el centro de un capítulo agrupado encuadra su racimo entero. */
  elegir(id: string): void {
    const n = this.nodos.get(id)
    if (!n) return
    if (n.virtual) { this.tocado = true; this.encuadrarRacimo(n.racimo, 600); return }
    this.o.alElegirDoc(id)
  }

  /** Vecinos de un documento; si es el centro de un capítulo, también los de sus partes. */
  private vecinosDe(doc: string): Set<string> {
    const n = this.nodos.get(doc)
    const propios = new Set([doc, ...(n?.partes ?? [])])
    const v = new Set<string>()
    for (const e of this.enlaces) {
      const s = idDe(e.source), t = idDe(e.target)
      if (propios.has(s)) v.add(t)
      if (propios.has(t)) v.add(s)
    }
    for (const p of n?.partes ?? []) v.add(p)
    return v
  }

  private alPasar(id: string | null): void {
    if (id === this.hover) return
    this.hover = id
    this.vecinosHover = id ? this.vecinosDe(id) : new Set()
    if (this.el) this.el.style.cursor = id ? 'pointer' : ''
  }

  resaltar(doc: string | null): void {
    this.resaltado = doc
    this.vecinos = doc ? this.vecinosDe(doc) : new Set()
  }

  /** Encuadre general: entra todo el anillo. Cuenta media etiqueta de cada capítulo: la que no cabe hacia afuera se
   *  ubica hacia adentro del anillo, que tiene aire, y el grafo no se achica por el largo de los textos. */
  encuadrar(ms = 600): void {
    if (!this.g || !this.el || !this.nodos.size) return
    const ns = [...this.nodos.values()].filter((n) => n.x != null && n.y != null)
    if (!ns.length) return
    const W = this.el.clientWidth, H = this.el.clientHeight
    const ctx = document.createElement('canvas').getContext('2d')
    const anchoEtiqueta = new Map<string, number>()
    // en un lienzo angosto (390) las etiquetas no mandan el encuadre: se recortan más y las que no caben se ocultan
    if (ctx && !this.compacto()) {
      ctx.font = fuenteEtiqueta(true, 1, this.pal)
      for (const n of ns) if (n.papel === 'centro') anchoEtiqueta.set(n.id, ctx.measureText(recortarEtiqueta(n.nombre, 34)).width + 8)
    }
    let k = 1, x0 = 0, x1 = 0, y0 = 0, y1 = 0
    for (let i = 0; i < 4; i++) {
      x0 = Infinity; x1 = -Infinity; y0 = Infinity; y1 = -Infinity
      for (const n of ns) {
        const w = (anchoEtiqueta.get(n.id) ?? 0) * MEDIA_ETIQUETA / k, r = this.radioConPartes(n, k)
        x0 = Math.min(x0, n.x! - r - (n.x! < 0 ? w : 0))
        x1 = Math.max(x1, n.x! + r + (n.x! >= 0 ? w : 0))
        y0 = Math.min(y0, n.y! - r); y1 = Math.max(y1, n.y! + r)
      }
      // arriba quedan las pestañas y abajo la leyenda, que flotan sobre el lienzo
      k = Math.min((W - (this.compacto() ? 24 : 32)) / Math.max(x1 - x0, 1), (H - (this.compacto() ? 96 : 136)) / Math.max(y1 - y0, 1), 4)
    }
    const t = this.o.reducido ? 0 : ms
    this.g.centerAt((x0 + x1) / 2, (y0 + y1) / 2, t)
    this.g.zoom(Math.max(k, 0.05), t)
  }

  /** Encuadra el racimo de un capítulo (centro, partes, anexos y faltantes) con aire alrededor y zoom tope ZOOM_RACIMO. */
  encuadrarRacimo(racimo: number, ms = 600): void {
    if (!this.g || !this.el) return
    const ns = [...this.nodos.values()].filter((n) => n.racimo === racimo && n.x != null && n.y != null)
    if (!ns.length) return
    const W = this.el.clientWidth, H = this.el.clientHeight
    let k = this.k, x0 = 0, x1 = 0, y0 = 0, y1 = 0
    for (let i = 0; i < 3; i++) {
      const rs = ns.map((n) => radioDibujado(n, k))
      x0 = Math.min(...ns.map((n, j) => n.x! - rs[j]!)); x1 = Math.max(...ns.map((n, j) => n.x! + rs[j]!))
      y0 = Math.min(...ns.map((n, j) => n.y! - rs[j]!)); y1 = Math.max(...ns.map((n, j) => n.y! + rs[j]!))
      // margen para las etiquetas a los lados y para las pestañas y la leyenda arriba y abajo
      const mx = this.compacto() ? 48 : 180, my = this.compacto() ? 120 : 160
      k = Math.min((W - mx) / Math.max(x1 - x0, 1), (H - my) / Math.max(y1 - y0, 1), ZOOM_RACIMO)
    }
    const t = this.o.reducido ? 0 : ms
    this.g.centerAt((x0 + x1) / 2, (y0 + y1) / 2, t)
    this.g.zoom(Math.max(k, 0.2), t)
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

  /** Relaciones del documento tal como vienen del backend (sin fundir ni agregar las de estructura del grupo). */
  relaciones(doc: string): EnlaceApi[] {
    const n = this.nodos.get(doc)
    const propios = new Set([doc, ...(n?.partes ?? [])])
    return this.crudos.map((c) => c.e).filter((e) => propios.has(e.s) || propios.has(e.t))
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

  /** Documentos activos: resaltado, con foco o bajo el puntero (con las partes, si es un capítulo agrupado). */
  private activos(): Set<string> {
    const a = new Set<string>()
    for (const id of [this.resaltado, this.foco, this.hover]) {
      if (!id) continue
      a.add(id)
      for (const p of this.nodos.get(id)?.partes ?? []) a.add(p)
    }
    return a
  }

  private activosCuadro: { t: number; a: Set<string> } = { t: -1, a: new Set() }

  /** Nivel de detalle (DESIGN.md 4.4): 1 visible, 0 oculta; entre ambos mientras se desvanece tras llegar. */
  private nivelEnlace(e: EnlaceGrafo): number {
    const ahora = performance.now()
    if (ahora - this.activosCuadro.t > 8) this.activosCuadro = { t: ahora, a: this.activos() }
    return opacidadNivel({ verbo: e.verbo, s: idDe(e.source), t: idDe(e.target), nace: e.nace },
      { capas: this.capas, activos: this.activosCuadro.a, ahora, entrada: DUR_ENLACE })
  }

  private pintarEnlace(e: EnlaceGrafo, ctx: CanvasRenderingContext2D, k: number): void {
    const nivel = this.nivelEnlace(e)
    if (nivel <= 0) return
    const s = idDe(e.source), t = idDe(e.target)
    const activos = this.activosCuadro.a
    const toca = activos.has(s) || activos.has(t)
    let op = this.resaltado && !toca ? 0.18 : 1
    if (this.modoRevision && !toca) op *= 0.5
    const reciente = this.recientes && e.orden >= this.crudos.length - 3
    pintarEnlace(ctx, e, k, this.pal, { ahora: performance.now(), opacidad: op * nivel, tocaResaltado: toca, reciente, reducido: this.o.reducido })
  }

  /** Prioridad de la etiqueta de un nodo (DESIGN.md 4.4); null si no se muestra con este zoom. */
  private prioridad(n: NodoGrafo, k: number, leidos: Set<string>): number | null {
    if (n.id === this.resaltado || n.id === this.foco || n.id === this.hover) return 100
    if (leidos.has(n.id)) return 90
    if (this.vecinos.has(n.id) || this.vecinosHover.has(n.id)) return n.papel === 'centro' ? 75 : 70
    if (n.papel === 'centro') return 60
    if (n.papel === 'parte') return k >= 1.3 ? 35 : null
    if (n.faltante) return k >= 2.2 ? 15 : null
    if (n.tipo === 'anexo') return !n.portada && k >= 1.6 ? 30 : null
    if (n.tipo === 'apendice') return k >= 2.4 ? 20 : null
    return null
  }

  private centroDe = new Map<number, NodoGrafo>()

  private compacto(): boolean { return (this.el?.clientWidth ?? 1000) < 560 }

  /** Radio que ocupa un nodo con sus satélites: la etiqueta del centro de un capítulo va por fuera de sus partes. */
  private radioConPartes(n: NodoGrafo, k: number): number {
    const r = radioDibujado(n, k)
    if (!n.virtual || !n.partes?.length) return r
    const cx = n.x ?? 0, cy = n.y ?? 0
    return Math.max(r + 3, ...n.partes.map((id) => { const p = this.nodos.get(id); return p ? Math.hypot((p.x ?? 0) - cx, (p.y ?? 0) - cy) + radioDibujado(p, k) : 0 }))
  }

  private lados(x: number, y: number, n?: NodoGrafo): Lado[] {
    // una parte lleva su etiqueta hacia afuera de su capítulo: dos partes vecinas no cruzan sus textos
    const c = n?.papel === 'parte' ? this.centroDe.get(n.racimo) : undefined
    if (c && n) {
      const dx = (n.x ?? 0) - (c.x ?? 0), dy = (n.y ?? 0) - (c.y ?? 0)
      const h: Lado = dx >= 0 ? 'der' : 'izq', v: Lado = dy >= 0 ? 'abajo' : 'arriba'
      const resto = (['der', 'izq', 'abajo', 'arriba'] as Lado[]).filter((l) => l !== h && l !== v)
      return Math.abs(dx) >= Math.abs(dy) ? [h, v, ...resto] : [v, h, ...resto]
    }
    const ancho = this.el?.clientWidth ?? 0
    const sx = this.g ? this.g.graph2ScreenCoords(x, y).x : 0
    const izquierda = sx > ancho * 0.85 || x < -1
    return izquierda ? ['izq', 'der', 'abajo', 'arriba'] : ['der', 'izq', 'abajo', 'arriba']
  }

  private pintarEtiquetas(ctx: CanvasRenderingContext2D, k: number, ahora: number): void {
    const leidos = this.burbujas.docsLeidos()
    const candidatas: (Candidata & { texto: string; capitulo: boolean; faltante: boolean; opacidad: number })[] = []
    const obstaculos: Obstaculo[] = []
    this.centroDe = new Map([...this.nodos.values()].filter((n) => n.virtual).map((n) => [n.racimo, n]))
    ctx.save()
    for (const n of this.nodos.values()) {
      obstaculos.push({ id: n.id, x: n.x ?? 0, y: n.y ?? 0, r: radioDibujado(n, k) + 1.5 })
      const prioridad = this.prioridad(n, k, leidos)
      if (prioridad == null) continue
      const op = this.opacidadNodo(n.id)
      if (op < 0.5 && n.id !== this.foco) continue
      const t = n.nace == null || this.o.reducido ? 1 : Math.min((ahora - n.nace) / DUR_AROS, 1)
      const capitulo = n.papel === 'centro'
      const base = n.faltante ? `${n.nombre} falta` : n.nombre
      const texto = prioridad >= 90 ? base : recortarEtiqueta(base, this.compacto() && k < 1 ? 18 : 34)
      ctx.font = fuenteEtiqueta(capitulo, k, this.pal)
      const alto = ((capitulo ? 12.5 : 11) * 1.3) / k
      candidatas.push({ id: n.id, x: n.x ?? 0, y: n.y ?? 0, r: this.radioConPartes(n, k), ancho: ctx.measureText(texto).width, alto,
        prioridad, lados: this.lados(n.x ?? 0, n.y ?? 0, n), forzada: prioridad >= 60, texto, capitulo, faltante: n.faltante, opacidad: op * t })
    }
    // los faltantes de cada racimo llevan un solo rótulo "Faltan N" mientras sus etiquetas propias no se ven
    if (k < 2.2) for (const g of this.faltantes) {
      const ns = g.ids.map((id) => this.nodos.get(id)).filter((n): n is NodoGrafo => !!n && n.x != null)
      if (!ns.length) continue
      if (this.resaltado && !ns.some((n) => this.vecinos.has(n.id))) continue
      const cx = ns.reduce((s, n) => s + (n.x ?? 0), 0) / ns.length, cy = ns.reduce((s, n) => s + (n.y ?? 0), 0) / ns.length
      const r = Math.max(...ns.map((n) => Math.hypot((n.x ?? 0) - cx, (n.y ?? 0) - cy) + radioDibujado(n, k)))
      const texto = ns.length === 1 ? 'Falta 1' : `Faltan ${ns.length}`
      ctx.font = fuenteEtiqueta(false, k, this.pal)
      const t = Math.min(...ns.map((n) => (n.nace == null || this.o.reducido ? 1 : Math.min((ahora - n.nace) / DUR_AROS, 1))))
      candidatas.push({ id: `faltan:${g.clave}`, x: cx, y: cy, r: r + 1 / k, ancho: ctx.measureText(texto).width, alto: 14.3 / k,
        prioridad: 40, lados: ['abajo', 'arriba', ...this.lados(cx, cy)], texto, capitulo: false, faltante: true, opacidad: t })
    }
    ctx.restore()
    const a = this.g?.screen2GraphCoords(4, 4), b = this.g?.screen2GraphCoords((this.el?.clientWidth ?? 0) - 4, (this.el?.clientHeight ?? 0) - 4)
    const limites = a && b ? { x0: a.x, y0: a.y, x1: b.x, y1: b.y } : undefined
    for (const u of ubicarEtiquetas(candidatas, obstaculos, 6 / k, limites)) {
      const c = candidatas.find((x) => x.id === u.id)!
      pintarEtiqueta(ctx, c.texto, u.caja, u.lado, k, this.pal, { capitulo: c.capitulo, faltante: c.faltante, opacidad: c.opacidad })
    }
  }

  private pintarEncima(ctx: CanvasRenderingContext2D, k: number): void {
    const ahora = performance.now()
    this.pintarEtiquetas(ctx, k, ahora)
    this.burbujas.pintar(ctx, k, this.pal, ahora, this.o.reducido, this.pausado)
  }

  /** Cuánto falta para que terminen las entradas (para saber si hay que seguir pintando). */
  animando(): boolean {
    const ahora = performance.now()
    return this.burbujas.hayMovimiento(ahora) || this.enlaces.some((e) => e.nace != null && ahora - e.nace < DUR_ENLACE)
  }
}
