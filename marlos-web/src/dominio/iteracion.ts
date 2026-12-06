/* Estado de la iteración de la evaluación en el tiempo t (iteracion.json de Argos, simulada). Reductor puro: el mismo t
   da siempre el mismo estado; retroceder recalcula desde 0. Nada de temporizadores aquí. */
import type { AristaEvento, EventoIteracion, IteracionArgos, MapaEvento } from '../api/tiposArgos'

export type VersionMapa = 0 | 1 | 2

export interface NodoIteracion { id: string; tipo: string; label: string; desde: number; inferido: boolean }
export interface AristaIteracion extends AristaEvento { desde: number }

export interface Observacion {
  id: string
  n: number
  org: string
  objetivos: string[]
  abiertaEn: number
  etapa: number
  resueltaEn: number | null
  /** Resuelta por el evento que aplica la propuesta de Argos (la Adenda 2): se dibuja más gruesa. */
  conPropuesta: boolean
}

export interface MarcaMapa { id: string; org: string; objs: string[]; cauces: number[]; boc: number[]; desde: number; resueltaEn: number | null }

export interface EstadoIteracion {
  t: number
  aplicados: number
  etapa: number
  version: VersionMapa
  nodos: Record<string, NodoIteracion>
  aristas: AristaIteracion[]
  observaciones: Record<string, Observacion>
  marcas: MarcaMapa[]
  /** Objetos del último evento que los nombra: la cámara del mapa va ahí. */
  encuadre: string[]
  cauces: boolean
  cargados: string[]
  aplicado: boolean
  rca: boolean
}

export const estadoInicial = (): EstadoIteracion => ({
  t: 0, aplicados: 0, etapa: 0, version: 0, nodos: {}, aristas: [], observaciones: {}, marcas: [], encuadre: [],
  cauces: false, cargados: [], aplicado: false, rca: false,
})

/** Tipo de un nodo que solo aparece como extremo de una arista (como en la demo de Argos). */
export function tipoDeId(id: string): string {
  if (/^regla:/.test(id)) return 'norma'
  if (/^compromiso:/.test(id)) return 'compromiso'
  if (/^rodal:/.test(id)) return 'linea_base'
  if (/^(camino|vertice|acceso|planta|tramo|proyecto|cauce|bocatoma)/.test(id)) return 'obra'
  if (/:/.test(id)) return 'norma'
  return 'documento'
}

export function etapaEn(it: Pick<IteracionArgos, 'inicio_etapa'>, t: number): number {
  let e = 0
  it.inicio_etapa.forEach((inicio, i) => { if (t >= inicio) e = i })
  return e
}

const numeroObs = (id: string, orden: number) => { const m = id.match(/-(\d+)$/); return m ? Number(m[1]) : orden }

function sumarGrafo(s: EstadoIteracion, ev: EventoIteracion): void {
  for (const n of ev.nodos ?? []) {
    const previo = s.nodos[n.id]
    if (!previo || previo.inferido) s.nodos[n.id] = { ...n, desde: previo?.desde ?? ev.t, inferido: false }
  }
  for (const a of ev.aristas ?? []) {
    for (const id of [a.de, a.a]) if (!s.nodos[id]) s.nodos[id] = { id, tipo: tipoDeId(id), label: id, desde: ev.t, inferido: true }
    if (!s.aristas.some((x) => x.de === a.de && x.a === a.a && x.rel === a.rel)) s.aristas.push({ de: a.de, a: a.a, rel: a.rel, desde: ev.t })
  }
}

function sumarObservaciones(s: EstadoIteracion, ev: EventoIteracion): void {
  for (const n of ev.nodos ?? []) {
    if (!n.id.startsWith('obs:') || s.observaciones[n.id]) continue
    const objetivos = (ev.aristas ?? []).filter((a) => a.de === n.id && a.rel === 'contradice').map((a) => a.a)
    s.observaciones[n.id] = { id: n.id, n: numeroObs(n.id, Object.keys(s.observaciones).length + 1), org: ev.org ?? n.tipo.toUpperCase(),
      objetivos, abiertaEn: ev.t, etapa: ev.etapa, resueltaEn: null, conPropuesta: false }
  }
}

function resolver(s: EstadoIteracion, ids: string[] | 'todas', t: number, conPropuesta: boolean): void {
  for (const o of Object.values(s.observaciones)) {
    if (o.resueltaEn == null && (ids === 'todas' || ids.includes(o.id))) s.observaciones[o.id] = { ...o, resueltaEn: t, conPropuesta }
  }
  s.marcas = s.marcas.map((m) => (m.resueltaEn == null && (ids === 'todas' || ids.includes(m.id)) ? { ...m, resueltaEn: t } : m))
}

function sumarMapa(s: EstadoIteracion, m: MapaEvento, ev: EventoIteracion): void {
  if (m.ver === 0 || m.ver === 1 || m.ver === 2) s.version = m.ver
  if (m.objs?.length) s.encuadre = m.objs
  if (m.cauces?.length) s.cauces = true
  const conObjeto = (m.objs?.length ?? 0) + (m.cauces?.length ?? 0) + (m.boc?.length ?? 0) > 0
  if (m.marca && conObjeto && !s.marcas.some((x) => x.id === m.marca)) {
    s.marcas = [...s.marcas, { id: m.marca, org: ev.org ?? '', objs: m.objs ?? [], cauces: m.cauces ?? [], boc: m.boc ?? [], desde: ev.t, resueltaEn: null }]
  }
}

/** Aplica un evento: devuelve un estado nuevo, nunca toca el anterior. */
export function aplicarEvento(previo: EstadoIteracion, ev: EventoIteracion): EstadoIteracion {
  const s: EstadoIteracion = { ...previo, nodos: { ...previo.nodos }, aristas: [...previo.aristas],
    observaciones: { ...previo.observaciones }, aplicados: previo.aplicados + 1 }
  sumarGrafo(s, ev)
  sumarObservaciones(s, ev)
  if (ev.cargar?.length) s.cargados = [...new Set([...s.cargados, ...ev.cargar])]
  if (ev.mapa) sumarMapa(s, ev.mapa, ev)
  const reemplazadas = (ev.aristas ?? []).filter((a) => a.rel === 'reemplaza' && a.a.startsWith('obs:')).map((a) => a.a)
  if (reemplazadas.length) resolver(s, reemplazadas, ev.t, !!ev.aplicar)
  if (ev.mapa?.resuelve) resolver(s, ev.mapa.resuelve, ev.t, !!ev.aplicar)
  if (ev.aplicar) s.aplicado = true
  if (s.nodos.rca) s.rca = true
  return s
}

/** Avanza hasta t; si t es anterior al estado, recalcula desde 0 (retroceder). */
export function avanzar(estado: EstadoIteracion, it: IteracionArgos, t: number): EstadoIteracion {
  let s = t < estado.t ? estadoInicial() : estado
  while (s.aplicados < it.eventos.length && it.eventos[s.aplicados]!.t <= t) s = aplicarEvento(s, it.eventos[s.aplicados]!)
  return { ...s, t, etapa: etapaEn(it, t) }
}

export const estadoEn = (it: IteracionArgos, t: number): EstadoIteracion => avanzar(estadoInicial(), it, t)

/** Cuántos eventos ocurrieron hasta t (inclusive). */
export function eventosHasta(it: IteracionArgos, t: number): number {
  let n = 0
  while (n < it.eventos.length && it.eventos[n]!.t <= t) n++
  return n
}

/* ---------------------------------------------------------------- tiempo y etapas */

/** "1:03": minutos y segundos, como el reloj de la línea de tiempo. */
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export const finEtapa = (it: IteracionArgos, i: number) => it.inicio_etapa[i + 1] ?? it.total

/** Flecha izquierda: al inicio de la etapa actual o, si ya está al inicio, a la anterior. */
export function inicioAnterior(it: IteracionArgos, t: number): number {
  const e = etapaEn(it, t)
  const inicio = it.inicio_etapa[e] ?? 0
  return t - inicio > 0.25 || e === 0 ? inicio : it.inicio_etapa[e - 1] ?? 0
}

export function inicioSiguiente(it: IteracionArgos, t: number): number {
  const e = etapaEn(it, t)
  return it.inicio_etapa[e + 1] ?? it.total
}

export const observacionesAbiertas = (s: EstadoIteracion) => Object.values(s.observaciones).filter((o) => o.resueltaEn == null)
export const observacionesResueltas = (s: EstadoIteracion) => Object.values(s.observaciones).filter((o) => o.resueltaEn != null)
