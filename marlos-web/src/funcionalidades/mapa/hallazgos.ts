/* Hallazgos del mapa por versión, desde sesion.json de Argos (DESIGN.md 12.3 y lámina 08). Puro y con prueba. */
import type { Gravedad } from '../../api/tipos'
import type { GeometriaArgos, HallazgoArgos, HechoArgos, PasoArgos, SesionArgos } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import { cifra, limpiar, nombreDoc } from './redaccion'

export interface Medida { cifra: string; referencia: string; cumple: boolean; tramo: number; marca: number }
export interface Propuesta { texto: string; deArgos: boolean; verEnPropuesta: string | null }

export type EstadoMapa = 'abierto' | 'resuelto' | 'pendiente'

export interface HallazgoMapa {
  /** Tema del mapa (estable entre versiones): "franja-camino-10", "CONAF-02", "DGA-03"... */
  id: string
  version: VersionMapa
  servicio: string
  severidad: Gravedad
  regla: string
  /** "pendiente": el tema todavía no aparece en esta versión. */
  estado: EstadoMapa
  abierto: boolean
  nota: string | null
  texto: string
  medida: Medida | null
  cita: { texto: string; donde: string } | null
  propuesta: Propuesta | null
  objetos: string[]
  ilustrativo: boolean
  enMapa: boolean
}

export const NOMBRE_VERSION: Record<VersionMapa, string> = { 0: 'el EIA', 1: 'la Adenda 1', 2: 'la Propuesta' }

/** Objetos de Argos que tienen geometría en el mapa (los demás escriben "falta el dato"). */
export const tieneGeometria = (id: string) => /^(camino:([A-D]|adenda-10(-rev)?)|rodal:C(159|156|290))$/.test(id)

export function versionDePaso(p: PasoArgos): VersionMapa {
  const v = `${p.carga.version} ${p.carga.nombre}`
  return /propuesta|repar/i.test(v) ? 2 : /adenda/i.test(v) ? 1 : 0
}

function medida(h: HallazgoArgos): Medida | null {
  const v = h.valor
  if (!v || !Number.isFinite(v.medido) || !Number.isFinite(v.requerido)) return null
  const tope = Math.max(v.medido, v.requerido) * 1.2 || 1
  const metros = v.unidad === 'm'
  return {
    cifra: `${cifra(v.medido)} ${v.unidad}`,
    referencia: metros ? `de ${cifra(v.requerido)} m exigidos` : `de ${cifra(v.requerido)} ${v.unidad} en el EIA`,
    cumple: metros ? v.medido >= v.requerido : v.medido === v.requerido,
    tramo: v.medido / tope, marca: v.requerido / tope,
  }
}

const esCitaTextual = (e: { doc_id: string; texto: string }) =>
  !/^(cartografia|propuesta|dga-ejemplo)/.test(e.doc_id) && !/^(dist|area|capas|camino minimo|sin dato|H=)/i.test(e.texto)

function cita(h: HallazgoArgos, hechos: HechoArgos[]): HallazgoMapa['cita'] {
  const ev = h.evidencia.find(esCitaTextual)
  const conTexto = (texto: string) => hechos.find((x) => x.cita?.texto === texto)?.cita
  if (ev) {
    const c = conTexto(ev.texto)
    return { texto: ev.texto, donde: `${nombreDoc(c?.doc_id ?? ev.doc_id)}${c?.pagina ? `, pág. ${c.pagina}` : ''}` }
  }
  if (h.regla !== 'CONAF-01') return null
  const franja = hechos.find((x) => x.objeto === 'compromiso:franja-30m' && x.cita?.doc_id === 'eia-cap01')?.cita
  return franja ? { texto: franja.texto, donde: `${nombreDoc(franja.doc_id)}${franja.pagina ? `, pág. ${franja.pagina}` : ''}` } : null
}

function texto(h: HallazgoArgos, hechos: HechoArgos[]): string {
  if (/resuelto al aplicar/i.test(h.explicacion)) {
    const regla = hechos.find((x) => x.objeto === `regla:${h.regla}`)?.cita?.texto.replace(/^[A-Z0-9-]+:\s*/, '')
    if (regla) return `${limpiar(regla)}: se resuelve al aplicar los cambios del módulo DGA.`
  }
  return limpiar(h.explicacion)
}

function propuestaPropia(h: HallazgoArgos): Propuesta | null {
  const p = h.propuesta
  if (!p) return null
  if (/parcelas/i.test(p.accion)) return { texto: 'Aportar parcelas nuevas. Mientras no lleguen, Argos mide contra el bosque de ambas versiones.', deArgos: false, verEnPropuesta: null }
  if (/mover/i.test(p.accion)) return null
  return { texto: limpiar(p.detalle), deArgos: false, verEnPropuesta: null }
}

/** La reparación de Argos (mover tramo) se ofrece en el hallazgo abierto que repara, con "Ver en Propuesta". */
function textoReparacion(rep: HallazgoArgos, G: GeometriaArgos | null): string {
  // solo los vértices que se mueven ("V2 16.3 m y V3 17.4 m"), no los que quedan fijos
  const nombres = [...(rep.propuesta?.detalle ?? '').matchAll(/(V\d) [\d.]+ m/g)].map((m) => m[1])
  const queda = rep.valor ? cifra(rep.valor.medido, 1) : null
  return `Mover un tramo${G ? ` de ${cifra(G.R.tramo, 0)} m` : ''} del camino 10, como máximo ${cifra(rep.propuesta?.cambio_max_m ?? 0, 1)} m` +
    `${nombres.length ? ` (vértices ${nombres.join(' y ')})` : ''}.${queda ? ` Queda a ${queda} m del bosque` : ''}` +
    `${G && G.R.newc === 0 ? ' y no cruza cauces nuevos.' : '.'}`
}

const RANGO: Record<Gravedad, number> = { alta: 0, media: 1, baja: 2 }
const ESTADO: Record<EstadoMapa, number> = { abierto: 0, resuelto: 1, pendiente: 2 }

/** Tema del mapa al que pertenece un hallazgo de Argos. La franja de 30 m (CONAF-01) se separa en los caminos del EIA
    y el camino 10 de la Adenda; las demás reglas se agrupan por regla (CONAF-02 junta los rodales redibujados). */
function tema(h: HallazgoArgos): string {
  if (h.regla === 'CONAF-01') return h.objetos.some((o) => /^camino:[A-D]$/.test(o)) ? 'franja-caminos-eia' : 'franja-camino-10'
  return h.regla
}

/** Los temas son los hallazgos propios de Argos sobre el EIA y la Adenda 1, más el DGA de mayor gravedad del ICSARA
    simulado (ilustrativo, como en la lámina 08). Las demás observaciones del ICSARA no son del mapa. */
function temas(crudos: { h: HallazgoArgos; v: VersionMapa; icsara: boolean }[]): string[] {
  const propios = crudos.filter((x) => !x.icsara && x.v < 2).map((x) => tema(x.h))
  const dga = crudos.filter((x) => x.h.servicio === 'DGA').sort((a, b) => RANGO[a.h.severidad] - RANGO[b.h.severidad])[0]
  return [...new Set([...propios, ...(dga ? [tema(dga.h)] : [])])]
}

/** "el rodal C041 (6,91 a 6,86 ha)" desde el texto crudo de Argos. */
function rodalConArea(h: HallazgoArgos): string | null {
  const m = h.explicacion.match(/rodal:?\s?(C\d+)\D*?(\d+[.,]\d+)\s*(?:->|a)\s*(\d+[.,]\d+)\s*ha/i)
  return m ? `${m[1]} (${m[2]!.replace('.', ',')} a ${m[3]!.replace('.', ',')} ha)` : null
}

const enumerar = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}`)

/** Un texto por tema y versión cuando Argos escribe un hallazgo por objeto (cuatro caminos, cuatro rodales). */
function textoGrupo(hs: HallazgoArgos[], rep: HallazgoArgos, hechos: HechoArgos[]): string {
  if (hs.length < 2) return texto(rep, hechos)
  const caminos = hs.map((h) => ({ l: h.objetos.map((o) => o.match(/^camino:([A-D])$/)?.[1]).find(Boolean), d: h.valor?.medido }))
  if (caminos.every((c) => c.l && c.d != null)) {
    const porCifra = new Map<string, string[]>()
    for (const c of caminos) porCifra.set(cifra(c.d!, 1), [...(porCifra.get(cifra(c.d!, 1)) ?? []), c.l!])
    const partes = [...porCifra].map(([d, ls], i) => `${ls.length > 1 ? `los caminos ${enumerar(ls)}` : `el camino ${ls[0]}`} ${i === 0 ? (ls.length > 1 ? 'están' : 'está') + ' ' : ''}a ${d} m`)
    const previo = limpiar(rep.explicacion.split(/\bpero\b/)[0] ?? '').replace(/,$/, '')
    return `${previo}, pero ${enumerar(partes)} de un bosque nativo de preservación.`
  }
  const rodales = hs.filter((h) => h !== rep).map(rodalConArea).filter((x): x is string => !!x)
  if (/^Mover el trazado no arregla/i.test(rep.explicacion)) {
    const todos = hs.map(rodalConArea).filter((x): x is string => !!x).sort()
    return `Mover el trazado no arregla esto: los rodales ${enumerar(todos)} siguen sin parcelas nuevas; se mantiene la medición contra el bosque de ambas versiones.`
  }
  return rodales.length ? `${texto(rep, hechos)} También cambian sin parcelas nuevas los rodales ${enumerar(rodales.sort())}.` : texto(rep, hechos)
}

/** Representante de un grupo: el que tiene la medida más lejos de lo exigido; si ninguno mide, el que tiene objeto en el mapa. */
function representante(hs: HallazgoArgos[]): HallazgoArgos {
  const brecha = (h: HallazgoArgos) => (h.valor && h.valor.requerido ? Math.abs(h.valor.requerido - h.valor.medido) / h.valor.requerido : -1)
  return [...hs].sort((a, b) => brecha(b) - brecha(a) || Number(b.objetos.some(tieneGeometria)) - Number(a.objetos.some(tieneGeometria)))[0]!
}

/** Hallazgos del mapa: el mismo conjunto de temas en las tres versiones; cambia el estado (abierto, resuelto o todavía
    no aparece), la medida y el texto. Una versión sin hallazgo de un tema hereda el estado de la anterior. */
export function hallazgosMapa(S: SesionArgos, G: GeometriaArgos | null): Record<VersionMapa, HallazgoMapa[]> {
  const hechos = S.pasos.flatMap((p) => p.hechos)
  const vistos = new Set<string>()
  const crudos: { h: HallazgoArgos; v: VersionMapa; icsara: boolean }[] = []
  for (const p of S.pasos) for (const h of p.hallazgos) {
    if (vistos.has(h.id)) continue
    vistos.add(h.id); crudos.push({ h, v: versionDePaso(p), icsara: h.estado === 'conciliacion_pedida' })
  }
  const lista = temas(crudos)
  const rep = crudos.find((x) => x.v === 2 && x.h.propuesta?.cambio_max_m)?.h
  const temaRep = rep ? tema(rep) : null
  const out: Record<VersionMapa, HallazgoMapa[]> = { 0: [], 1: [], 2: [] }

  for (const t of lista) {
    const deTema = crudos.filter((x) => tema(x.h) === t && (!x.icsara || x.h.servicio === 'DGA'))
    const todos = deTema.map((x) => x.h)
    const severidad = todos.map((h) => h.severidad).sort((a, b) => RANGO[a] - RANGO[b])[0] ?? 'media'
    const primera = Math.min(...deTema.map((x) => x.v)) as VersionMapa
    let previo: HallazgoMapa | null = null
    for (const v of [0, 1, 2] as const) {
      const hs = deTema.filter((x) => x.v === v).map((x) => x.h)
      let h: HallazgoMapa
      if (!hs.length && !previo) {
        const r = representante(todos)
        h = { id: t, version: v, servicio: r.servicio, severidad, regla: r.regla, estado: 'pendiente', abierto: false,
          nota: `Aparece en ${NOMBRE_VERSION[primera]}`, texto: textoGrupo(deTema.filter((x) => x.v === primera).map((x) => x.h), r, hechos),
          medida: null, cita: null, propuesta: null, objetos: [], ilustrativo: esIlustrativo(r), enMapa: false }
      } else if (!hs.length) {
        h = { ...previo!, version: v, propuesta: previo!.propuesta && { ...previo!.propuesta, verEnPropuesta: null } }
      } else {
        const r = representante(hs)
        const abierto = hs.some((x) => x.estado !== 'resuelto')
        const objetos = [...new Set(hs.flatMap((x) => x.objetos))]
        const repara = rep && abierto && t === temaRep && v < 2
        h = {
          id: t, version: v, servicio: r.servicio, severidad, regla: r.regla, estado: abierto ? 'abierto' : 'resuelto', abierto,
          nota: abierto ? null : `Resuelto en ${NOMBRE_VERSION[v]}`, texto: textoGrupo(hs, r, hechos),
          medida: medida(r) ?? (abierto && previo?.abierto ? previo.medida : null), cita: cita(r, hechos) ?? previo?.cita ?? null,
          propuesta: repara ? { texto: textoReparacion(rep, G), deArgos: true, verEnPropuesta: t }
            : r === rep ? { texto: textoReparacion(rep, G), deArgos: true, verEnPropuesta: null }
            : propuestaPropia(r) ?? (abierto && previo?.abierto ? previo.propuesta : null),
          objetos, ilustrativo: hs.some(esIlustrativo), enMapa: objetos.some(tieneGeometria),
        }
      }
      out[v].push(h)
      previo = h
    }
  }
  for (const v of [0, 1, 2] as const) {
    out[v] = out[v].map((h, i) => ({ h, i })).sort((a, b) => ESTADO[a.h.estado] - ESTADO[b.h.estado]
      || RANGO[a.h.severidad] - RANGO[b.h.severidad] || Number(!a.h.enMapa) - Number(!b.h.enMapa) || a.i - b.i).map((x) => x.h)
  }
  return out
}

const esIlustrativo = (h: HallazgoArgos) => /^\[Ilustrativo/.test(h.explicacion) || h.evidencia[0]?.doc_id === 'dga-ejemplo'

/** Hallazgo que la lámina muestra seleccionado al entrar: el primero abierto con medida y objeto en el mapa. */
export const principal = (lista: HallazgoMapa[]) => lista.find((h) => h.abierto && h.enMapa && h.medida) ?? lista.find((h) => h.enMapa) ?? null
