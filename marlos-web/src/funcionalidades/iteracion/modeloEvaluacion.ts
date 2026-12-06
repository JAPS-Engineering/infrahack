/* Del estado de la iteración al dibujo del grafo de la evaluación (DESIGN.md 12.4). Puro: las observaciones no son
   nodos, son aristas del organismo a su objeto; las respuestas del titular tampoco: resuelven observaciones. */
import type { EstadoIteracion } from '../../dominio/iteracion'
import { etiquetaDeId } from '../mapa/redaccion'

export type Forma = 'doc' | 'anexo' | 'obra' | 'obraReemplazada' | 'bosque' | 'agua' | 'norma' | 'compromiso' | 'org' | 'rca'
export type Estilo = 'parte' | 'remite' | 'exige' | 'autoria' | 'abierta' | 'resuelta' | 'recien'

export interface NodoVista { id: string; forma: Forma; etiqueta: string; r: number; color: string | null; desde: number }
export interface AristaVista { id: string; de: string; a: string; estilo: Estilo; color: string | null; texto: string | null; desde: number }
export interface ModeloEvaluacion { nodos: NodoVista[]; aristas: AristaVista[] }

const ORGANISMO: Record<string, { token: string; sigla: string }> = {
  'org:CONAF': { token: '--o-conaf', sigla: 'CONAF' }, 'org:DGA': { token: '--o-dga', sigla: 'DGA' },
  'org:SEA': { token: '--o-sea', sigla: 'SEA' }, 'org:TITULAR': { token: '--o-titular', sigla: 'Tit.' },
}
const PRINCIPAL = /^(eia|adenda-\d+|icsara:\d+)$/
const SECUENCIA = ['eia', 'icsara:1', 'adenda-1', 'icsara:2', 'adenda-2', 'rca']
const oculto = (id: string) => /^(obs|resp):/.test(id)

function forma(id: string, tipo: string, s: EstadoIteracion): Forma {
  if (id.startsWith('org:')) return 'org'
  if (id === 'rca') return 'rca'
  if (/^cauce:/.test(id)) return 'agua'
  if (tipo === 'linea_base' || /^rodal:/.test(id)) return 'bosque'
  if (tipo === 'compromiso') return 'compromiso'
  if (tipo === 'norma') return 'norma'
  if (tipo === 'obra') {
    const reemplazada = (/^camino:[A-D]$/.test(id) && s.version >= 1) || (id === 'camino:adenda-10' && s.version === 2)
    return reemplazada ? 'obraReemplazada' : 'obra'
  }
  return PRINCIPAL.test(id) ? 'doc' : 'anexo'
}

const RADIO: Record<Forma, number> = { doc: 12, anexo: 7, obra: 9, obraReemplazada: 9, bosque: 9, agua: 9, norma: 5, compromiso: 9, org: 17, rca: 14 }

function nodo(id: string, tipo: string, label: string, desde: number, s: EstadoIteracion): NodoVista {
  const f = forma(id, tipo, s)
  const org = ORGANISMO[id]
  let etiqueta = org?.sigla ?? etiquetaDeId(id, label)
  if (f === 'obraReemplazada') etiqueta += ' (reemplazado)'
  const r = id === 'eia' ? 16 : /^icsara:/.test(id) ? 10 : RADIO[f]
  return { id, forma: f, etiqueta, r, color: org ? org.token : null, desde }
}

function estiloRelacion(de: string, a: string, rel: string, nodos: Map<string, NodoVista>): Estilo | null {
  if (rel === 'reemplaza' || rel === 'contradice') return null
  if (rel === 'exige') return 'exige'
  const origen = nodos.get(de), destino = nodos.get(a)
  if (origen?.forma === 'org') return 'autoria'
  if (rel === 'afirma' && origen?.forma === 'doc' && destino?.forma === 'anexo') return 'parte'
  return 'remite'
}

/** Lo resuelto por la propuesta aplicada se marca más grueso hasta la RCA. */
export function modeloEvaluacion(s: EstadoIteracion): ModeloEvaluacion {
  const nodos = new Map<string, NodoVista>()
  for (const n of Object.values(s.nodos)) if (!oculto(n.id)) nodos.set(n.id, nodo(n.id, n.tipo, n.label, n.desde, s))
  const aristas: AristaVista[] = []
  for (const e of s.aristas) {
    if (oculto(e.de) || oculto(e.a) || !nodos.has(e.de) || !nodos.has(e.a) || e.de === e.a) continue
    const estilo = estiloRelacion(e.de, e.a, e.rel, nodos)
    if (!estilo) continue
    aristas.push({ id: `${e.de}>${e.a}>${e.rel}`, de: e.de, a: e.a, estilo, color: estilo === 'autoria' ? nodos.get(e.de)!.color : null, texto: null, desde: e.desde })
  }
  // la secuencia del expediente: cada ICSARA remite a lo que observa y cada Adenda al ICSARA que responde
  const cadena = SECUENCIA.filter((id) => nodos.has(id))
  cadena.slice(1).forEach((id, i) => {
    const previo = cadena[i]!
    if (!aristas.some((a) => (a.de === id && a.a === previo) || (a.de === previo && a.a === id))) {
      aristas.push({ id: `${id}>${previo}>secuencia`, de: id, a: previo, estilo: 'remite', color: null, texto: null, desde: nodos.get(id)!.desde })
    }
  })
  for (const o of Object.values(s.observaciones)) {
    const objetivo = o.objetivos.find((x) => !x.startsWith('regla:')) ?? o.objetivos[0]
    const org = `org:${o.org}`
    if (!objetivo || !nodos.has(objetivo) || !nodos.has(org)) continue
    const resuelta = o.resueltaEn != null && o.resueltaEn <= s.t
    const estilo: Estilo = !resuelta ? 'abierta' : o.conPropuesta && s.etapa < 5 ? 'recien' : 'resuelta'
    aristas.push({ id: o.id, de: org, a: objetivo, estilo, color: null, desde: o.abiertaEn,
      texto: estilo === 'abierta' ? `N.º ${o.n}` : estilo === 'recien' ? `N.º ${o.n} resuelta` : null })
  }
  return { nodos: [...nodos.values()], aristas }
}
