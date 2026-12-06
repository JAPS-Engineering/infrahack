/* Fichas de puntero: el motivo de cada relación con su cita literal, y el resumen de un documento. */
import { nombreCorto } from '../../dominio/documentos'
import { idDe, type EnlaceGrafo, type NodoGrafo } from './modelo'

const escapar = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const VERBOS: Record<string, string> = { parte_de: 'es parte de', remite_a: 'remite a', trata_tema: 'trata el mismo tema que', pas: 'PAS' }

export function textoEnlace(e: EnlaceGrafo, nodos: Map<string, NodoGrafo>): string {
  const a = nodos.get(idDe(e.source)), b = nodos.get(idDe(e.target))
  const de = a ? nombreCorto(a) : idDe(e.source), al = b ? nombreCorto(b) : idDe(e.target)
  const pas = e.verbo === 'pas' ? (/PAS\s*(\d+)/.exec(e.motivo)?.[0] ?? 'PAS') : null
  const titulo = pas ? `${pas}: ${de} y ${al}` : `${de} ${VERBOS[e.verbo] ?? e.verbo} ${al}${b?.faltante ? ', que falta' : ''}`
  return `<b>${escapar(titulo)}</b><br><span>${escapar(e.motivo)}</span>`
}

export function textoNodo(n: NodoGrafo, enlaces: EnlaceGrafo[]): string {
  const rel = enlaces.filter((e) => idDe(e.source) === n.id || idDe(e.target) === n.id).length
  const pags = n.faltante ? 'citado, no viene en el material' : `${n.paginas} ${n.paginas === 1 ? 'página' : 'páginas'}`
  return `<b>${escapar(n.nombre)}</b><br><span>${pags}, ${rel} ${rel === 1 ? 'relación' : 'relaciones'}</span>`
}
