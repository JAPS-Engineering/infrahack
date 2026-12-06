/* Estado de la ingesta (entrelazado) reconstruido desde sus eventos. */
import type { EnlaceApi, EventoIngesta, FaseIngesta, NodoApi, Organismo } from '../api/tipos'

export interface AvanceFase { hecho: number; total: number }

export interface EstadoIngesta {
  ultimoId: number
  fases: Partial<Record<FaseIngesta, AvanceFase>>
  faseActual: FaseIngesta | null
  docs: Record<string, NodoApi>
  ordenDocs: string[]
  enlaces: EnlaceApi[]
  organismos: Organismo[]
  error: string | null
}

export const ingestaInicial: EstadoIngesta = {
  ultimoId: 0, fases: {}, faseActual: null, docs: {}, ordenDocs: [], enlaces: [], organismos: [], error: null,
}

function aplicar(s: EstadoIngesta, e: EventoIngesta): EstadoIngesta {
  switch (e.tipo) {
    case 'ingesta_estado':
      return { ...s, faseActual: e.datos.fase, fases: { ...s.fases, [e.datos.fase]: { hecho: e.datos.hecho, total: e.datos.total } } }
    case 'documento_agregado': {
      const d = e.datos
      const nodo: NodoApi = { id: d.doc, titulo: d.titulo, tipo: d.tipo, capitulo: d.capitulo, anexo: d.anexo ?? null,
        apendice: null, rol: d.rol ?? null, paginas: d.paginas, faltante: d.faltante, portada: /portada/i.test(d.titulo) }
      return { ...s, docs: { ...s.docs, [d.doc]: nodo }, ordenDocs: s.docs[d.doc] ? s.ordenDocs : [...s.ordenDocs, d.doc] }
    }
    case 'enlace_agregado':
      return { ...s, enlaces: [...s.enlaces, { s: e.datos.de, t: e.datos.a, verbo: e.datos.verbo, motivo: e.datos.motivo }] }
    case 'organismo_sugerido':
      return { ...s, organismos: [...s.organismos, e.datos] }
    case 'error':
      return { ...s, error: e.datos.mensaje }
    default:
      return s
  }
}

export function reducirIngesta(s: EstadoIngesta, lote: EventoIngesta[]): EstadoIngesta {
  let r = s
  for (const e of lote) {
    if (e.id <= r.ultimoId) continue
    r = { ...aplicar(r, e), ultimoId: e.id }
  }
  return r
}

export const ingestaLista = (s: EstadoIngesta) => s.faseActual === 'lista'

export interface FilaFase { fase: FaseIngesta; nombre: string; estado: 'hecha' | 'en-curso' | 'pendiente'; cifra: string; avance: number }

const NOMBRES: Record<FaseIngesta, string> = {
  copia: 'Copia del material', texto: 'Texto por página', ocr: 'Lectura de escaneados (OCR)', indice: 'Índice de documentos',
  enlaces: 'Relaciones', organismos: 'Organismos sugeridos', lista: 'Listo',
}

/** Filas de fases con su cifra ("61 de 93"). Las relaciones se cuentan por eventos recibidos. */
export function filasFases(s: EstadoIngesta, origen: 'seia' | 'pdf'): FilaFase[] {
  const orden: FaseIngesta[] = origen === 'seia' ? ['copia', 'indice', 'enlaces', 'organismos']
    : ['texto', ...(s.fases.ocr ? ['ocr' as const] : []), 'indice', 'enlaces', 'organismos']
  const lista = ingestaLista(s)
  const posActual = s.faseActual ? orden.indexOf(s.faseActual) : -1
  return orden.map((fase, i) => {
    const a = s.fases[fase]
    let hecho = a?.hecho ?? 0
    const total = a?.total ?? 0
    if (fase === 'indice') hecho = Object.keys(s.docs).length
    if (fase === 'enlaces') hecho = s.enlaces.length
    if (fase === 'organismos') hecho = s.organismos.length
    const hecha = lista || (a != null && i < posActual) || (a != null && total > 0 && hecho >= total)
    const estado = hecha ? 'hecha' : a ? 'en-curso' : 'pendiente'
    const cifra = estado === 'pendiente' ? 'en espera' : `${hecho} de ${total}`
    return { fase, nombre: NOMBRES[fase], estado, cifra, avance: total ? Math.min(hecho / total, 1) : estado === 'hecha' ? 1 : 0 }
  })
}
