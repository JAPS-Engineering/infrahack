/* Datos de Argos para el expediente 2161730166 (datos/argos/2161730166/PROCEDENCIA.md). Real: geometría y cifras;
   simulado: la iteración (ICSARA, respuestas del titular, RCA). */
import type { Gravedad } from './tipos'

export type Punto = [number, number]
export type Anillo = Punto[]
export type Poligono = Anillo[]

/** demo-modulo/data.js: metros en proyección local, con y invertida para SVG. */
export interface GeometriaArgos {
  bounds: [number, number, number, number]
  L: {
    bnp_eia: Poligono[]
    bnp_ad: Poligono[]
    roads_eia: Poligono[]
    roads_eia_bad: number[]
    roads_eia_ids: number[]
    ze_eia: Poligono[]
    axes_ad: Punto[][]
    fates: { letter: string; lab: Punto; eia: Poligono; kind: string; d: number; de: number; da: number }[]
    streams: { j: number; pts: Punto[] }[]
    axis0: Punto[]
    axis_best: Punto[]
    ctrl_pts: Punto[]
    ctrl_best: Punto[]
    eia_min_pt: Punto[]
    ad_eia_pt: Punto[]
  }
  R: {
    hw: number; eia_min_d: number; eia_total_roads: number; d_ad_eia: number; d_ad_ad: number; d_new_c290: number
    rodal_eia: string; rodal_ad: string; ha_eia: number; ha_ad: number; ha_c290_eia: number; tramo: number; newc: number
    best: { y: number[]; ok: boolean; d: number; H: number }
  }
}

export interface CitaArgos { doc_id: string; pagina: number | null; texto: string }
export interface HechoArgos { id: string; objeto: string; atributo: string; valor: unknown; unidad: string | null; cita: CitaArgos | null }
export interface ValorArgos { medido: number; requerido: number; unidad: string }
export interface PropuestaArgos { accion: string; detalle: string; cambio_max_m: number | null }

export interface HallazgoArgos {
  id: string
  tipo: string
  servicio: string
  severidad: Gravedad
  objetos: string[]
  regla: string
  explicacion: string
  evidencia: { doc_id: string; texto: string }[]
  valor: ValorArgos | null
  estado: string
  propuesta?: PropuestaArgos
}

export interface PasoArgos {
  n: number
  carga: { doc_id: string; nombre: string; tipo: string; version: string }
  hechos: HechoArgos[]
  hallazgos: HallazgoArgos[]
  mapa?: { capas: string[]; resaltar: string[] }
}

export interface SesionArgos { proyecto: string; motor: string; pasos: PasoArgos[] }

export interface NodoEvento { id: string; tipo: string; label: string }
export interface AristaEvento { de: string; a: string; rel: string }

export interface MapaEvento {
  ver?: number
  objs?: string[]
  cauces?: number[]
  boc?: number[]
  marca?: string
  resuelve?: string[] | 'todas'
}

export interface EventoIteracion {
  t: number
  etapa: number
  org?: string
  texto: string
  nodos?: NodoEvento[]
  aristas?: AristaEvento[]
  mapa?: MapaEvento
  cargar?: string[]
  aplicar?: boolean
}

export interface IteracionArgos { etapas: string[]; inicio_etapa: number[]; total: number; eventos: EventoIteracion[] }
