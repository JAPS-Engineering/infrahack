/* Fichas de puntero: el motivo de cada relación con su cita literal, y el resumen de un documento. */
import { nombreCorto } from '../../dominio/documentos'
import { textoLegible } from '../../dominio/textos'
import { idDe, type EnlaceGrafo, type NodoGrafo } from './modelo'

const escapar = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

const VERBOS: Record<string, string> = { parte_de: 'es parte de', remite_a: 'remite a', trata_tema: 'trata el mismo tema que', pas: 'PAS' }

const nombreDe = (n: NodoGrafo | undefined, id: string) => (n ? (n.virtual || n.papel === 'parte' ? n.nombre : nombreCorto(n)) : id)

export function textoEnlace(e: EnlaceGrafo, nodos: Map<string, NodoGrafo>): string {
  const a = nodos.get(idDe(e.source)), b = nodos.get(idDe(e.target))
  const de = nombreDe(a, idDe(e.source)), al = nombreDe(b, idDe(e.target))
  const pas = e.verbo === 'pas' ? (/PAS\s*(\d+)/.exec(e.motivo)?.[0] ?? 'PAS') : null
  const titulo = pas ? `${pas}: ${de} y ${al}` : `${de} ${VERBOS[e.verbo] ?? e.verbo} ${al}${b?.faltante ? ', que falta' : ''}`
  const cuenta = e.cuenta > 1 ? ` (${e.cuenta} relaciones)` : ''
  const motivos = e.motivos.slice(0, 3).map((m) => `<span>${escapar(textoLegible(m))}</span>`).join('<br>')
  const resto = e.motivos.length > 3 ? `<br><span>y ${e.motivos.length - 3} motivos más</span>` : ''
  return `<b>${escapar(titulo + cuenta)}</b><br>${motivos}${resto}`
}

export function textoNodo(n: NodoGrafo, enlaces: EnlaceGrafo[]): string {
  if (n.virtual) {
    const partes = n.partes?.length ?? 0
    return `<b>${escapar(n.nombre)}</b><br><span>${partes} partes, ${n.paginas} páginas. Clic para acercar sus partes.</span>`
  }
  const rel = enlaces.filter((e) => !e.sintetica && (idDe(e.source) === n.id || idDe(e.target) === n.id)).reduce((s, e) => s + e.cuenta, 0)
  const pags = n.faltante ? 'citado, no viene en el material' : `${n.paginas} ${n.paginas === 1 ? 'página' : 'páginas'}`
  return `<b>${escapar(n.nombre)}</b><br><span>${pags}, ${rel} ${rel === 1 ? 'relación' : 'relaciones'}</span>`
}
