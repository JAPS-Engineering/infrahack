/* Contratos del backend (docs/marlos/diseno.md). */
export type TipoDoc = 'capitulo' | 'anexo' | 'apendice' | 'documento' | 'seccion' | 'otro' | 'indice'
export type Verbo = 'parte_de' | 'remite_a' | 'trata_tema' | 'pas'
export type Gravedad = 'alta' | 'media' | 'baja'
export type EstadoCorrida = 'preparando' | 'revisando' | 'consolidando' | 'evaluando' | 'terminada' | 'cancelada' | 'error'
export type Motor = 'inkling' | 'falso' | 'claude' | 'codex'

export interface NodoApi {
  id: string
  titulo: string
  tipo: TipoDoc
  capitulo: number | null
  anexo: string | null
  apendice: string | null
  rol: string | null
  paginas: number
  faltante: boolean
  portada: boolean
}

export interface EnlaceApi { s: string; t: string; verbo: Verbo; motivo: string }
export interface GrafoApi { nodes: NodoApi[]; links: EnlaceApi[] }

export interface Organismo { entidad: string; puntaje: number; motivos: string[]; sugerido: boolean }

export interface ResumenProyecto {
  documentos: number
  faltantes: number
  paginas: number
  enlaces: number
  organismos_sugeridos: number
  pas_citados: string[]
}

export interface Corrida {
  id: string
  proyecto: string
  motor: Motor
  organismos: string[]
  ciego: boolean
  inicio: string
  estado: EstadoCorrida
  fin?: string
  agentes?: number
  hallazgos?: number
  verificados?: number
  icsara?: number
  uso?: { tokens_entrada?: number; tokens_salida?: number; llamadas?: number }
}

export interface ProyectoBase {
  id: string
  origen: 'seia' | 'pdf'
  seia_id: string | null
  ciego: boolean
  nombre: string
  tipo_presentacion?: string
  sector?: string
  tipologia?: string
  region?: string
  comuna?: string
  titular?: string
  estado: 'ingesta' | 'lista'
  resumen?: ResumenProyecto
  /** Trae datos de Argos (mapa e iteración): solo Penco por ahora. */
  argos?: boolean
}

export interface Proyecto extends ProyectoBase { organismos: Organismo[]; corridas: Corrida[] }

export interface Cita { doc: string | null; pagina: number | null; texto: string; verificada: boolean }

export interface Hallazgo {
  id: string
  agente: string
  entidad: string
  grupo: string
  motor: string
  capitulo_icsara: string
  componente: string
  pas: string
  gravedad: Gravedad
  tipo: string
  observacion: string
  citas: Cita[]
  confianza: Gravedad
}

export interface ObservacionIcsara extends Hallazgo { organismos: string[]; origen: string[]; numero: string }

export interface Estimacion { agentes: number; tokens: number; minutos: number }

export interface MetricasOrganismo {
  n_real: number
  n_sim: number
  completas?: number
  parciales?: number
  no?: number
  cobertura_ponderada?: number | null
  precision_util?: number | null
  nota?: string
}
export type Evaluacion = Record<string, MetricasOrganismo>

export interface JuicioReal {
  id: string
  cobertura: 'completa' | 'parcial' | 'no'
  por: string[]
  nota: string
  capitulo_icsara: string | null
  componente: string | null
  resumen: string | null
}
export interface DetalleEvaluacion { entidad: string; metricas: MetricasOrganismo; reales: JuicioReal[] }

/* ---------------------------------------------------------------- eventos */
interface E<T extends string, D> { id: number; ts: string; tipo: T; datos: D }

export type EventoCorrida =
  | E<'corrida_estado', { estado: EstadoCorrida; motor?: Motor; organismos?: string[]; agentes?: number;
      estimacion?: { tokens: number; minutos: number }; detalle?: string }>
  | E<'agente_aparece', { agente: string; entidad: string; grupo: string; docs: string[] }>
  | E<'agente_lee', { agente: string; doc: string; pag_ini: number; pag_fin: number }>
  | E<'agente_busca', { agente: string; patron: string }>
  | E<'hallazgo', Hallazgo>
  | E<'agente_termina', { agente: string; n: number; tokens?: number; segundos: number; ok: boolean; llamadas?: number }>
  | E<'oficio_listo', { entidad: string; n: number }>
  | E<'icsara_actualizado', { version: number; por_capitulo: Record<string, number> }>
  | E<'fuga_sospechosa', { agente: string; ruta: string }>
  | E<'uso', { tokens: number; llamadas: number; cache?: number }>
  | E<'error', { donde: string; mensaje: string }>

export type FaseIngesta = 'copia' | 'texto' | 'ocr' | 'indice' | 'enlaces' | 'organismos' | 'lista'

export type EventoIngesta =
  | E<'ingesta_estado', { fase: FaseIngesta; hecho: number; total: number }>
  | E<'documento_agregado', { doc: string; titulo: string; paginas: number; capitulo: number | null; tipo: TipoDoc;
      rol?: string | null; anexo?: string | null; faltante: boolean }>
  | E<'enlace_agregado', { de: string; a: string; verbo: Verbo; motivo: string }>
  | E<'organismo_sugerido', Organismo>
  | E<'error', { donde: string; mensaje: string }>

export const TIPOS_CORRIDA: EventoCorrida['tipo'][] = ['corrida_estado', 'agente_aparece', 'agente_lee', 'agente_busca',
  'hallazgo', 'agente_termina', 'oficio_listo', 'icsara_actualizado', 'fuga_sospechosa', 'uso', 'error']
export const TIPOS_INGESTA: EventoIngesta['tipo'][] = ['ingesta_estado', 'documento_agregado', 'enlace_agregado',
  'organismo_sugerido', 'error']
