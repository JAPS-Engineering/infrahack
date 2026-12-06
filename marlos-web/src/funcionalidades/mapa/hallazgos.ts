/* Hallazgos del mapa por versión, desde sesion.json de Argos (DESIGN.md 12.3). Puro y con prueba. */
import type { Gravedad } from '../../api/tipos'
import type { GeometriaArgos, HallazgoArgos, HechoArgos, PasoArgos, SesionArgos } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import { cifra, limpiar, nombreDoc } from './redaccion'

export interface Medida { cifra: string; referencia: string; cumple: boolean; tramo: number; marca: number }
export interface Propuesta { texto: string; deArgos: boolean; verEnPropuesta: string | null }

export interface HallazgoMapa {
  id: string
  version: VersionMapa
  servicio: string
  severidad: Gravedad
  regla: string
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
    if (regla) return `${limpiar(regla)}: se resuelve al aplicar los cambios del módulo DGA de Argos.`
  }
  return limpiar(h.explicacion)
}

function propuestaPropia(h: HallazgoArgos): Propuesta | null {
  const p = h.propuesta
  if (!p) return null
  if (/parcelas/i.test(p.accion)) return { texto: 'Aportar parcelas nuevas. Mientras no lleguen, Marlos mide contra el bosque de ambas versiones.', deArgos: false, verEnPropuesta: null }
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

export function hallazgosMapa(S: SesionArgos, G: GeometriaArgos | null): Record<VersionMapa, HallazgoMapa[]> {
  const hechos = S.pasos.flatMap((p) => p.hechos)
  const out: Record<VersionMapa, HallazgoMapa[]> = { 0: [], 1: [], 2: [] }
  const vistos = new Set<string>()
  const crudos: { h: HallazgoArgos; v: VersionMapa }[] = []
  for (const p of S.pasos) for (const h of p.hallazgos) {
    if (h.estado === 'conciliacion_pedida' || vistos.has(h.id)) continue
    vistos.add(h.id); crudos.push({ h, v: versionDePaso(p) })
  }
  const rep = crudos.find((x) => x.v === 2 && x.h.propuesta?.cambio_max_m)?.h
  for (const { h, v } of crudos) {
    const abierto = h.estado !== 'resuelto'
    const reparado = rep && abierto && v === 1 && h.regla === rep.regla && h.valor?.unidad === 'm' && h.objetos.some((o) => rep.objetos.includes(o))
    out[v].push({
      id: h.id, version: v, servicio: h.servicio, severidad: h.severidad, regla: h.regla, abierto,
      nota: abierto ? null : `Resuelto en ${NOMBRE_VERSION[v]}`, texto: texto(h, hechos), medida: medida(h), cita: cita(h, hechos),
      propuesta: reparado ? { texto: textoReparacion(rep, G), deArgos: true, verEnPropuesta: rep.id }
        : h.id === rep?.id ? { texto: textoReparacion(rep, G), deArgos: true, verEnPropuesta: null } : propuestaPropia(h),
      objetos: h.objetos, ilustrativo: /^\[Ilustrativo/.test(h.explicacion) || h.evidencia[0]?.doc_id === 'dga-ejemplo',
      enMapa: h.objetos.some(tieneGeometria),
    })
  }
  for (const v of [0, 1, 2] as const) {
    out[v] = out[v].map((h, i) => ({ h, i })).sort((a, b) => Number(!a.h.abierto) - Number(!b.h.abierto)
      || RANGO[a.h.severidad] - RANGO[b.h.severidad] || Number(!a.h.enMapa) - Number(!b.h.enMapa) || a.i - b.i).map((x) => x.h)
  }
  return out
}

/** Hallazgo que la lámina muestra seleccionado al entrar: el primero abierto con medida y objeto en el mapa. */
export const principal = (lista: HallazgoMapa[]) => lista.find((h) => h.abierto && h.enMapa && h.medida) ?? lista.find((h) => h.enMapa) ?? null
