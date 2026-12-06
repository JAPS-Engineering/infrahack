/* "Cap. 2 se relaciona con 7 documentos: remite a ...; Cap. 3 y Cap. 4 remiten a él." */
import type { EnlaceApi, NodoApi } from '../../api/tipos'
import { siglaDocumento } from '../../dominio/documentos'

const lista = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`)

export function describirRelaciones(doc: string, nodos: (id: string) => NodoApi | undefined, enlaces: EnlaceApi[]): string {
  const n = nodos(doc)
  if (!n) return ''
  const sale = enlaces.filter((e) => e.s === doc && e.verbo === 'remite_a').map((e) => nodos(e.t)).filter((x): x is NodoApi => !!x)
  const entra = enlaces.filter((e) => e.t === doc && e.verbo === 'remite_a').map((e) => nodos(e.s)).filter((x): x is NodoApi => !!x)
  const vecinos = new Set(enlaces.filter((e) => e.s === doc || e.t === doc).map((e) => (e.s === doc ? e.t : e.s)))
  const presentes = sale.filter((x) => !x.faltante).map(siglaDocumento)
  const faltan = sale.filter((x) => x.faltante).map((x) => x.anexo ?? '')
  const partes = [
    presentes.length ? `remite a ${lista(presentes)}` : '',
    faltan.length ? `a ${faltan.length === 1 ? 'el anexo' : 'los anexos'} ${lista(faltan)}, que ${faltan.length === 1 ? 'falta' : 'faltan'}` : '',
  ].filter(Boolean).join(' y ')
  const desde = [...new Set(entra.map(siglaDocumento))]
  return `${siglaDocumento(n)} se relaciona con ${vecinos.size} ${vecinos.size === 1 ? 'documento' : 'documentos'}${partes ? `: ${partes}` : ''}.`
    + (desde.length ? ` ${lista(desde)} ${desde.length === 1 ? 'remite' : 'remiten'} a él.` : '')
}
