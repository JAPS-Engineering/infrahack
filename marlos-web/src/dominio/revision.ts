/* Estado de una corrida reconstruido solo desde sus eventos (reproducible y testeable). */
import type { EstadoCorrida, EventoCorrida, Gravedad, Hallazgo, Motor } from '../api/tipos'

export type EstadoAgente = 'leyendo' | 'busca' | 'termino' | 'error'

export interface Agente {
  id: string
  entidad: string
  grupo: string
  docs: string[]
  estado: EstadoAgente
  doc: string | null
  pagIni: number | null
  pagFin: number | null
  patron: string | null
  n: number
  tokens: number | null
  segundos: number | null
  error: string | null
}

export interface EstadoRevision {
  ultimoId: number
  estado: EstadoCorrida | null
  detalle: string | null
  motor: Motor | null
  organismos: string[]
  totalAgentes: number | null
  estimacion: { tokens: number; minutos: number } | null
  agentes: Record<string, Agente>
  ordenAgentes: string[]
  hallazgos: Hallazgo[]
  icsara: { version: number; porCapitulo: Record<string, number> }
  oficios: Record<string, number>
  uso: { tokens: number; llamadas: number } | null
  errores: { donde: string; mensaje: string }[]
  fugas: { agente: string; ruta: string }[]
}

export const revisionInicial: EstadoRevision = {
  ultimoId: 0, estado: null, detalle: null, motor: null, organismos: [], totalAgentes: null, estimacion: null,
  agentes: {}, ordenAgentes: [], hallazgos: [], icsara: { version: 0, porCapitulo: {} }, oficios: {}, uso: null,
  errores: [], fugas: [],
}

export const FINALES: EstadoCorrida[] = ['terminada', 'cancelada', 'error']
export const esFinal = (e: EstadoCorrida | null) => e != null && FINALES.includes(e)

function agente(s: EstadoRevision, id: string, cambio: Partial<Agente>): EstadoRevision {
  const previo = s.agentes[id]
  if (!previo) return s
  return { ...s, agentes: { ...s.agentes, [id]: { ...previo, ...cambio } } }
}

function aplicar(s: EstadoRevision, e: EventoCorrida): EstadoRevision {
  switch (e.tipo) {
    case 'corrida_estado': {
      const d = e.datos
      return { ...s, estado: d.estado, detalle: d.detalle ?? null, motor: d.motor ?? s.motor,
        organismos: d.organismos ?? s.organismos, totalAgentes: d.agentes ?? s.totalAgentes,
        estimacion: d.estimacion ?? s.estimacion }
    }
    case 'agente_aparece': {
      const d = e.datos
      const nuevo: Agente = { id: d.agente, entidad: d.entidad, grupo: d.grupo, docs: d.docs, estado: 'leyendo', doc: null,
        pagIni: null, pagFin: null, patron: null, n: 0, tokens: null, segundos: null, error: null }
      return { ...s, agentes: { ...s.agentes, [d.agente]: nuevo },
        ordenAgentes: s.ordenAgentes.includes(d.agente) ? s.ordenAgentes : [...s.ordenAgentes, d.agente] }
    }
    case 'agente_lee':
      return agente(s, e.datos.agente, { estado: 'leyendo', doc: e.datos.doc, pagIni: e.datos.pag_ini, pagFin: e.datos.pag_fin })
    case 'agente_busca':
      return agente(s, e.datos.agente, { estado: 'busca', patron: e.datos.patron })
    case 'hallazgo': {
      const a = s.agentes[e.datos.agente]
      // el backend puede emitir los hallazgos de un agente después de su agente_termina (que ya trae la cuenta)
      const conCuenta = a && a.estado !== 'termino' && a.estado !== 'error' ? agente(s, a.id, { n: a.n + 1 }) : s
      return { ...conCuenta, hallazgos: [...s.hallazgos, e.datos] }
    }
    case 'agente_termina': {
      const d = e.datos
      return agente(s, d.agente, { estado: d.ok ? 'termino' : 'error', n: Math.max(d.n, s.agentes[d.agente]?.n ?? 0), tokens: d.tokens ?? null, segundos: d.segundos })
    }
    case 'oficio_listo':
      return { ...s, oficios: { ...s.oficios, [e.datos.entidad]: e.datos.n } }
    case 'icsara_actualizado':
      return { ...s, icsara: { version: e.datos.version, porCapitulo: e.datos.por_capitulo } }
    case 'fuga_sospechosa':
      return { ...s, fugas: [...s.fugas, e.datos] }
    case 'uso':
      return { ...s, uso: { tokens: e.datos.tokens, llamadas: e.datos.llamadas } }
    case 'error': {
      const con = { ...s, errores: [...s.errores, e.datos] }
      return s.agentes[e.datos.donde] ? agente(con, e.datos.donde, { error: e.datos.mensaje }) : con
    }
    default:
      return s
  }
}

/** Aplica un lote de eventos en orden; ignora los ya vistos (reconexión con Last-Event-ID). */
export function reducirRevision(s: EstadoRevision, lote: EventoCorrida[]): EstadoRevision {
  let r = s
  for (const e of lote) {
    if (e.id <= r.ultimoId) continue
    r = { ...aplicar(r, e), ultimoId: e.id }
  }
  return r
}

export interface ResumenAgentes { leyendo: number; terminaron: number; enCola: number; conError: number }

export function resumenAgentes(s: EstadoRevision): ResumenAgentes {
  const todos = s.ordenAgentes.map((id) => s.agentes[id]!)
  const terminaron = todos.filter((a) => a.estado === 'termino').length
  const conError = todos.filter((a) => a.estado === 'error').length
  const leyendo = todos.length - terminaron - conError
  const enCola = esFinal(s.estado) ? 0 : Math.max((s.totalAgentes ?? todos.length) - todos.length, 0)
  return { leyendo, terminaron, enCola, conError }
}

export function porGravedad(hs: Hallazgo[]): Record<Gravedad, number> {
  const r: Record<Gravedad, number> = { alta: 0, media: 0, baja: 0 }
  for (const h of hs) r[h.gravedad] += 1
  return r
}

/** Alguna cita no se pudo ubicar en su documento (filtro "Sin verificar"). */
export const conCitaSinVerificar = (h: Hallazgo) => h.citas.some((c) => !c.verificada)
/** Ninguna cita verificada: la interfaz no dibuja su arista hacia el documento. */
export const sinCitaVerificada = (h: Hallazgo) => !h.citas.some((c) => c.verificada)
export const numeroHallazgo = (h: Pick<Hallazgo, 'id'>) => Number.parseInt(h.id.replace(/\D/g, ''), 10) || 0
