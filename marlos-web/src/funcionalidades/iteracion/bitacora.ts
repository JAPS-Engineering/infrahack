/* Bitácora de la iteración (DESIGN.md 12.4): eventos agrupados por etapa, el más reciente arriba, con quién, si es
   simulado, el texto en la voz del oficio y su efecto. Puro. */
import type { Gravedad } from '../../api/tipos'
import type { EventoIteracion, IteracionArgos, SesionArgos } from '../../api/tiposArgos'
import type { EstadoIteracion, Observacion } from '../../dominio/iteracion'

export interface Efecto { tipo: 'ok' | 'abre'; texto: string }
export interface Entrada {
  clave: string; t: number; quien: string; token: string; simulado: boolean; texto: string
  obs: { n: number; gravedad: Gravedad | null } | null; efectos: Efecto[]; actual: boolean; sigue: boolean
}
export interface Grupo { etapa: number; nombre: string; nota: string; entradas: Entrada[] }

const TOKEN: Record<string, string> = { CONAF: '--o-conaf', DGA: '--o-dga', SEA: '--o-sea', Titular: '--o-titular', Verificador: '--tinta-3' }
const FUENTE = /^(Fuente|Norma|Guía):/

function quien(ev: EventoIteracion): string {
  if (/^Cumple /.test(ev.texto)) return 'Verificador'
  if (ev.org === 'TIT') return 'Titular'
  if (ev.org === 'CONAF' || ev.org === 'DGA' || ev.org === 'SEA') return ev.org
  return ev.etapa === 2 || ev.etapa === 4 ? 'Titular' : 'SEA'
}

const punto = (s: string) => (/[.:]$/.test(s) ? s : `${s}.`)

function texto(ev: EventoIteracion): string {
  if (/^Cumple /.test(ev.texto)) return punto(`Vuelve a medir: ${ev.texto.replace(/^Cumple/, 'cumple').replace(':', ',')}${/ m$/.test(ev.texto) ? ' exigidos' : ''}`)
  const obs = ev.texto.match(/^(CONAF|DGA) observa: (.*)$/)
  if (obs) return punto(`Observa: ${obs[2]}`)
  return punto(ev.texto)
}

/** Gravedad de una observación simulada: la del hallazgo de Argos del mismo organismo con su regla o su objeto. */
export function gravedadObservacion(o: Observacion, S: SesionArgos | null): Gravedad | null {
  if (!S) return null
  const hs = S.pasos.flatMap((p) => p.hallazgos).filter((h) => h.servicio === o.org)
  const regla = o.objetivos.find((x) => x.startsWith('regla:'))?.slice(6)
  const h = (regla && hs.find((x) => x.regla === regla)) || hs.find((x) => x.objetos.some((ob) => o.objetivos.includes(ob)))
  return h ? h.severidad : null
}

function entrada(ev: EventoIteracion, i: number, s: EstadoIteracion, it: IteracionArgos, S: SesionArgos | null): Entrada {
  const q = quien(ev)
  const nodoObs = ev.nodos?.find((n) => n.id.startsWith('obs:'))
  const o = nodoObs ? s.observaciones[nodoObs.id] : undefined
  const efectos: Efecto[] = []
  const resuelve = ev.mapa?.resuelve
  if (Array.isArray(resuelve)) for (const id of resuelve) { const r = s.observaciones[id]; if (r) efectos.push({ tipo: 'ok', texto: `Resuelve N.º ${r.n}` }) }
  if (resuelve === 'todas') efectos.push({ tipo: 'ok', texto: 'Cierra las observaciones que quedaban abiertas' })
  if (o && o.resueltaEn != null && o.resueltaEn <= s.t) {
    const etapa = it.etapas[it.inicio_etapa.reduce((e, inicio, j) => (o.resueltaEn! >= inicio ? j : e), 0)]
    efectos.push({ tipo: 'ok', texto: `Resuelta en ${etapa}` })
  }
  return {
    clave: `e${i}`, t: ev.t, quien: q, token: TOKEN[q] ?? '--o-otro', texto: texto(ev), efectos, actual: false, sigue: false,
    simulado: ev.etapa >= 1 && q !== 'Verificador' && (q === 'Titular' || q === 'CONAF' || q === 'DGA'),
    obs: o ? { n: o.n, gravedad: gravedadObservacion(o, S) } : null,
  }
}

/** Grupos por etapa (más reciente arriba) hasta el estado; el evento que sigue va arriba en itálica. */
export function bitacora(it: IteracionArgos, s: EstadoIteracion, S: SesionArgos | null): Grupo[] {
  const grupos = new Map<number, Grupo>()
  const grupo = (e: number) => {
    if (!grupos.has(e)) grupos.set(e, { etapa: e, nombre: it.etapas[e] ?? '', nota: '', entradas: [] })
    return grupos.get(e)!
  }
  const fuentes = it.eventos.slice(0, s.aplicados).filter((ev) => FUENTE.test(ev.texto))
  it.eventos.slice(0, s.aplicados).forEach((ev, i) => {
    if (FUENTE.test(ev.texto)) {
      if (ev !== fuentes[fuentes.length - 1]) return
      const n = fuentes.filter((x) => x.texto.startsWith('Fuente')).length, m = fuentes.length - n
      grupo(ev.etapa).entradas.unshift({ ...entrada(ev, i, s, it, S), texto: `${n} ${n === 1 ? 'fuente' : 'fuentes'}, ${m} ${m === 1 ? 'norma' : 'normas'}.` })
      return
    }
    grupo(ev.etapa).entradas.unshift(entrada(ev, i, s, it, S))
  })
  const actual = grupos.get(it.eventos[s.aplicados - 1]?.etapa ?? -1)?.entradas[0]
  if (actual) actual.actual = true
  const sig = it.eventos[s.aplicados]
  if (sig && s.aplicados > 0) grupo(Math.max(s.etapa, it.eventos[s.aplicados - 1]!.etapa)).entradas.unshift({ ...entrada(sig, s.aplicados, s, it, S), sigue: true, efectos: [] })
  const lista = [...grupos.values()].sort((a, b) => b.etapa - a.etapa)
  const enCurso = s.aplicados < it.eventos.length
  lista.forEach((g, i) => { g.nota = i === 0 && enCurso ? 'en curso' : `${g.entradas.filter((x) => !x.sigue).length} eventos` })
  return lista
}
