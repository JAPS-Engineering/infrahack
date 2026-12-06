/* Documentos que el EIA cita y no vienen en el material, con cuántas veces se citan y dónde. */
import type { EnlaceApi, NodoApi } from '../api/tipos'

export interface MotivoCita { cita: string | null; pagina: number | null; menciones: number }

/** "cita «…texto…» (pág. 41); 3 menciones" */
export function leerMotivo(motivo: string): MotivoCita {
  const cita = /«…?(.*?)…?»/.exec(motivo)?.[1]?.trim() ?? null
  const pag = /\(p[áa]g\. (\d+)\)/.exec(motivo)
  const men = /(\d+) menciones/.exec(motivo)
  return { cita, pagina: pag ? Number(pag[1]) : null, menciones: men ? Number(men[1]) : 1 }
}

export interface FaltanteCitado { doc: NodoApi; veces: number; cita: string | null; desde: string; pagina: number | null }

export function faltantesCitados(docs: Record<string, NodoApi>, enlaces: EnlaceApi[]): FaltanteCitado[] {
  const por = new Map<string, FaltanteCitado>()
  for (const e of enlaces) {
    const destino = docs[e.t]
    if (e.verbo !== 'remite_a' || !destino?.faltante) continue
    const m = leerMotivo(e.motivo)
    const previo = por.get(e.t)
    if (previo) {
      previo.veces += m.menciones
      continue
    }
    por.set(e.t, { doc: destino, veces: m.menciones, cita: m.cita, desde: e.s, pagina: m.pagina })
  }
  for (const d of Object.values(docs)) {
    if (d.faltante && !por.has(d.id)) por.set(d.id, { doc: d, veces: 0, cita: null, desde: '', pagina: null })
  }
  return [...por.values()].sort((a, b) => b.veces - a.veces || (a.doc.anexo ?? '').localeCompare(b.doc.anexo ?? '', 'es', { numeric: true }))
}
