/* Grafos grandes (DESIGN.md 4.4): partes de un mismo capítulo bajo un solo centro, racimo de cada documento, aristas
   repetidas fundidas y qué aristas se ven según el nivel de detalle. Lógica pura, sin canvas. */
import type { EnlaceApi, NodoApi, Verbo } from '../../api/tipos'
import { limpiarTexto, nombreCorto } from '../../dominio/documentos'

/** Sección y parte leídas del título de un capítulo: "Capitulo 03-Seccion B- Ecosistemas Terrestres Parte 1 Rev.0". */
export interface ParteCapitulo { letra: string | null; parte: number | null; tema: string }

const minusculas = (t: string) => t.split(' ').map((p, i) => {
  if (/^[A-ZÁÉÍÓÚÑ]{2,}$/.test(p)) return p
  const m = p.toLowerCase()
  return i === 0 ? m.charAt(0).toUpperCase() + m.slice(1) : m
}).join(' ')

const TILDES: [RegExp, string][] = [[/\bfisico\b/gi, 'físico'], [/\bhidrologia\b/gi, 'hidrología'], [/\bgeologia\b/gi, 'geología']]

export function leerParte(titulo: string): ParteCapitulo {
  const partes = limpiarTexto(titulo).split(' — ')
  let t = partes[partes.length - 1] ?? titulo
  const letra = /Secci[oó]n\s*[-_.]?\s*([A-Z])\b/i.exec(t)?.[1]?.toUpperCase() ?? null
  const parte = /\bParte\s*(\d+)/i.exec(t)?.[1]
  t = t.replace(/^.*?Secci[oó]n\s*[-_.]?\s*[A-Z]\b\s*[-_.:]*\s*/i, '')
    .replace(/^(?:00\s+)?Cap(?:ítulo|itulo|\.)?\s*\d+\s*[-_.:]*\s*/i, '')
    .replace(/\bParte\s*\d+/i, '').replace(/\bRev\.?\s*\d+(?:\.\w+)?\.?/gi, '').replace(/\s+/g, ' ').trim()
  let tema = t ? minusculas(t) : ''
  for (const [rx, rep] of TILDES) tema = tema.replace(rx, rep)
  return { letra, parte: parte ? Number(parte) : null, tema }
}

export interface CentroCapitulo {
  id: string; capitulo: number; partes: string[]; nombre: string; rol: string | null; paginas: number; maxPaginas: number
}
export interface ParteAgrupada { capitulo: number; sigla: string; nombre: string; centro: string }
export interface Agrupacion {
  centros: CentroCapitulo[]
  partes: Map<string, ParteAgrupada>
  racimo: Map<string, number>
}

export const idCentro = (capitulo: number) => `capitulo:${capitulo}`

/** Capítulo al que pertenece un documento; uno sin capítulo ni anexo (faltante, suelto) va con el capítulo que más lo cita. */
function racimoDe(n: NodoApi, citas: Map<string, Map<number, number>>): number {
  if (n.capitulo != null) return n.capitulo
  const prefijo = n.anexo ? /^(\d+)/.exec(n.anexo)?.[1] : undefined
  if (prefijo) return Number(prefijo)
  const quien = citas.get(n.id)
  if (quien?.size) return [...quien].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]![0]
  return -1
}

export function agrupar(nodos: NodoApi[], enlaces: EnlaceApi[]): Agrupacion {
  const porId = new Map(nodos.map((n) => [n.id, n]))
  const citas = new Map<string, Map<number, number>>()
  for (const e of enlaces) {
    const c = porId.get(e.s)?.capitulo
    if (c == null) continue
    const m = citas.get(e.t) ?? new Map<number, number>()
    m.set(c, (m.get(c) ?? 0) + 1)
    citas.set(e.t, m)
  }
  const racimo = new Map(nodos.map((n) => [n.id, racimoDe(n, citas)]))

  const porCapitulo = new Map<number, NodoApi[]>()
  for (const n of nodos) {
    if (n.tipo !== 'capitulo' || n.faltante || n.capitulo == null) continue
    porCapitulo.set(n.capitulo, [...(porCapitulo.get(n.capitulo) ?? []), n])
  }
  const centros: CentroCapitulo[] = []
  const partes = new Map<string, ParteAgrupada>()
  for (const [cap, lista] of [...porCapitulo].sort((a, b) => a[0] - b[0])) {
    if (lista.length < 2) continue
    const id = idCentro(cap)
    const leidas = lista.map((n) => ({ n, p: leerParte(n.titulo) }))
      .sort((a, b) => (a.p.letra ?? '').localeCompare(b.p.letra ?? '') || (a.p.parte ?? 0) - (b.p.parte ?? 0)
        || a.n.titulo.localeCompare(b.n.titulo, 'es', { numeric: true }))
    // sin letra de sección, la sigla es el número de parte; los archivos sin «Parte N» toman el siguiente libre
    const usadas = new Set(leidas.filter(({ p }) => !p.letra && p.parte != null).map(({ p }) => p.parte))
    let libre = 1
    leidas.forEach(({ n, p }) => {
      let numero = p.parte
      if (!p.letra && numero == null) {
        while (usadas.has(libre)) libre++
        numero = libre
        usadas.add(libre)
      }
      const sigla = p.letra ? `${p.letra}${p.parte ?? ''}` : String(numero)
      const nombre = p.letra
        ? `${cap}${p.letra}${p.tema ? ` ${p.tema}` : ''}${p.parte ? `, parte ${p.parte}` : ''}`
        : `Cap. ${cap}, parte ${sigla}${p.tema ? ` ${p.tema}` : ''}`
      partes.set(n.id, { capitulo: cap, sigla, nombre, centro: id })
    })
    const roles = new Set(lista.map((n) => n.rol))
    const conRol = lista.find((n) => n.rol)
    centros.push({
      id, capitulo: cap, partes: leidas.map((x) => x.n.id),
      nombre: roles.size === 1 && conRol ? nombreCorto(conRol) : `Cap. ${cap}`,
      rol: roles.size === 1 ? (conRol?.rol ?? null) : null,
      paginas: lista.reduce((s, n) => s + n.paginas, 0), maxPaginas: Math.max(...lista.map((n) => n.paginas)),
    })
  }
  return { centros, partes, racimo }
}

/** Aristas fundidas: mismo verbo entre los mismos documentos (con sentido en `parte_de` y `remite_a`). */
export interface EnlaceFundido { clave: string; s: string; t: string; verbo: Verbo; motivos: string[]; cuenta: number; ultimo: number }

export function claveEnlace(e: Pick<EnlaceApi, 's' | 't' | 'verbo'>): string {
  const simetrico = e.verbo === 'trata_tema' || e.verbo === 'pas'
  const [a, b] = simetrico && e.t < e.s ? [e.t, e.s] : [e.s, e.t]
  return `${e.verbo}|${a}|${b}`
}

export function fundirEnlaces(enlaces: EnlaceApi[]): EnlaceFundido[] {
  const m = new Map<string, EnlaceFundido>()
  enlaces.forEach((e, i) => {
    const clave = claveEnlace(e)
    const f = m.get(clave)
    if (f) { f.cuenta++; f.ultimo = i; if (!f.motivos.includes(e.motivo)) f.motivos.push(e.motivo) }
    else m.set(clave, { clave, s: e.s, t: e.t, verbo: e.verbo, motivos: [e.motivo], cuenta: 1, ultimo: i })
  })
  return [...m.values()]
}

/** Capas de relaciones: por defecto solo la estructura. */
export const CAPAS_INICIALES: ReadonlySet<Verbo> = new Set<Verbo>(['parte_de'])

/** Una arista recién llegada se dibuja, queda un momento y, si su capa está apagada, se desvanece en este tiempo. */
export const DESVANECE = 1400

export interface NivelDetalle {
  capas: ReadonlySet<Verbo>
  /** Documentos resaltados, con foco o bajo el puntero: sus aristas se ven siempre. */
  activos: ReadonlySet<string>
  ahora: number
  /** Duración de la entrada de una arista (DUR_ENLACE). */
  entrada: number
}

/** Opacidad de una arista según el nivel de detalle: 1 visible, 0 oculta, intermedio mientras se desvanece. */
export function opacidadNivel(e: { verbo: Verbo; s: string; t: string; nace: number | null }, n: NivelDetalle): number {
  if (n.capas.has(e.verbo) || n.activos.has(e.s) || n.activos.has(e.t)) return 1
  if (e.nace == null) return 0
  const t = n.ahora - e.nace - n.entrada
  if (t <= 0) return 1
  return Math.max(0, 1 - t / DESVANECE)
}

/** Grosor relativo de una arista fundida: crece con la cuenta y se detiene en el triple. */
export const factorCuenta = (cuenta: number) => Math.min(1 + Math.log2(Math.max(cuenta, 1)) * 0.6, 3)
