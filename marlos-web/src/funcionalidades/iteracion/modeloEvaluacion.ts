/* Del estado de la iteración al dibujo del grafo de la evaluación (DESIGN.md 12.4). Puro: las observaciones no son
   nodos, son aristas del organismo a su objeto; las respuestas del titular tampoco: resuelven observaciones, y lo que
   afirman queda como relación de la Adenda que las trae. */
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

/* Agrupación (DESIGN.md 4.4 y lámina 09): las normas, guías y reglas van en un nodo "16 normas"; los caminos A a D, en uno
   solo; las fuentes del EIA sin relación propia (solo su parte_de y ninguna observación), en "Otros 6 anexos". Un grupo
   de un solo miembro no se forma: el nodo queda como es. Las aristas se trasladan al grupo y se funden. */
interface Grupo { id: string; es: (n: NodoVista) => boolean; vista: (ms: NodoVista[]) => Pick<NodoVista, 'forma' | 'etiqueta' | 'r'> }

function letras(ms: NodoVista[]): string {
  const l = ms.map((m) => m.id.slice(-1)).sort()
  return l.length === 2 ? `${l[0]} y ${l[1]}` : `${l[0]} a ${l[l.length - 1]}`
}

function grupos(aristas: AristaVista[], objetivos: Set<string>): Grupo[] {
  const suelta = (id: string) => !objetivos.has(id) && aristas.every((a) => (a.de !== id && a.a !== id) || (a.a === id && a.estilo === 'parte'))
  return [
    { id: 'grupo:normas', es: (n) => n.forma === 'norma', vista: (ms) => ({ forma: 'norma', etiqueta: `${ms.length} normas`, r: 7 }) },
    { id: 'grupo:caminos', es: (n) => /^camino:[A-D]$/.test(n.id), vista: (ms) => {
      const reemplazados = ms.every((m) => m.forma === 'obraReemplazada')
      return { forma: reemplazados ? 'obraReemplazada' : 'obra', etiqueta: `Caminos ${letras(ms)}${reemplazados ? ' (reemplazados)' : ''}`, r: 9 }
    } },
    { id: 'grupo:anexos', es: (n) => n.forma === 'anexo' && n.id.startsWith('src:') && suelta(n.id), vista: (ms) => ({ forma: 'anexo', etiqueta: `Otros ${ms.length} anexos`, r: 8 }) },
  ]
}

/** Lo resuelto por la propuesta aplicada se marca más grueso hasta la RCA. */
export function modeloEvaluacion(s: EstadoIteracion): ModeloEvaluacion {
  const nodos = new Map<string, NodoVista>()
  for (const n of Object.values(s.nodos)) if (!oculto(n.id)) nodos.set(n.id, nodo(n.id, n.tipo, n.label, n.desde, s))
  // lo que afirma una respuesta lo afirma la Adenda que la trae (la última ingresada antes de la respuesta)
  const adendas = Object.values(s.nodos).filter((n) => /^adenda-\d+$/.test(n.id)).sort((a, b) => a.desde - b.desde)
  const autor = (id: string) => {
    if (!id.startsWith('resp:')) return id
    const t = s.nodos[id]?.desde ?? Infinity
    return adendas.filter((a) => a.desde <= t).pop()?.id ?? id
  }
  const crudas: AristaVista[] = []
  for (const r of s.aristas) {
    const e = { ...r, de: autor(r.de) }
    if (oculto(e.de) || oculto(e.a) || !nodos.has(e.de) || !nodos.has(e.a) || e.de === e.a) continue
    if (crudas.some((x) => x.id === `${e.de}>${e.a}>${e.rel}`)) continue
    const estilo = estiloRelacion(e.de, e.a, e.rel, nodos)
    if (!estilo) continue
    crudas.push({ id: `${e.de}>${e.a}>${e.rel}`, de: e.de, a: e.a, estilo, color: estilo === 'autoria' ? nodos.get(e.de)!.color : null, texto: null, desde: e.desde })
  }
  const objetivoDe = (o: EstadoIteracion['observaciones'][string]) => o.objetivos.find((x) => !x.startsWith('regla:')) ?? o.objetivos[0]
  const objetivos = new Set(Object.values(s.observaciones).map(objetivoDe).filter((x): x is string => !!x))
  const destino = new Map<string, string>()
  for (const g of grupos(crudas, objetivos)) {
    const ms = [...nodos.values()].filter(g.es)
    if (ms.length < 2) continue
    for (const m of ms) { destino.set(m.id, g.id); nodos.delete(m.id) }
    nodos.set(g.id, { id: g.id, ...g.vista(ms), color: null, desde: Math.min(...ms.map((m) => m.desde)) })
  }
  const en = (id: string) => destino.get(id) ?? id
  const aristas: AristaVista[] = []
  const vistas = new Set<string>()
  for (const e of crudas) {
    const de = en(e.de), a = en(e.a)
    const id = de === e.de && a === e.a ? e.id : `${de}>${a}>${e.estilo}`
    if (de === a || vistas.has(id)) continue
    vistas.add(id)
    aristas.push({ ...e, id, de, a })
  }
  // la secuencia del expediente: cada ICSARA remite a lo que observa y cada Adenda al ICSARA que responde
  const cadena = SECUENCIA.filter((id) => nodos.has(id))
  cadena.slice(1).forEach((id, i) => {
    const previo = cadena[i]!
    if (!aristas.some((a) => (a.de === id && a.a === previo) || (a.de === previo && a.a === id))) {
      aristas.push({ id: `${id}>${previo}>secuencia`, de: id, a: previo, estilo: 'remite', color: null, texto: null, desde: nodos.get(id)!.desde })
    }
  })
  // cada observación va del organismo a cada objeto que nombra (sin reglas); el N.º va en la del primero
  for (const o of Object.values(s.observaciones)) {
    const org = `org:${o.org}`
    if (!nodos.has(org)) continue
    const primero = objetivoDe(o)
    const objetos = [...new Set([primero, ...o.objetivos.filter((x) => !x.startsWith('regla:'))].filter((x): x is string => !!x).map(en))]
      .filter((x) => nodos.has(x))
    const resuelta = o.resueltaEn != null && o.resueltaEn <= s.t
    const estilo: Estilo = !resuelta ? 'abierta' : o.conPropuesta && s.etapa < 5 ? 'recien' : 'resuelta'
    objetos.forEach((objetivo, i) => aristas.push({ id: i ? `${o.id}>${objetivo}` : o.id, de: org, a: objetivo, estilo, color: null, desde: o.abiertaEn,
      texto: i ? null : estilo === 'abierta' ? `N.º ${o.n}` : estilo === 'recien' ? `N.º ${o.n} resuelta` : null }))
  }
  return { nodos: [...nodos.values()], aristas }
}
