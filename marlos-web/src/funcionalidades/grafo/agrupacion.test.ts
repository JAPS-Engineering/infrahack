import { describe, expect, it } from 'vitest'
import type { EnlaceApi, GrafoApi, NodoApi, Verbo } from '../../api/tipos'
import {
  agrupar, CAPAS_INICIALES, claveEnlace, DESVANECE, factorCuenta, fundirEnlaces, idCentro, leerParte, opacidadNivel,
  type NivelDetalle,
} from './agrupacion'
import { asignarAnclas } from './disposicion'
import type { NodoGrafo } from './modelo'
import penco from './__fixtures__/grafo-penco.json'

const grafoPenco = penco as GrafoApi

const nodo = (id: string, extra: Partial<NodoApi> = {}): NodoApi => ({
  id, titulo: id, tipo: 'anexo', capitulo: null, anexo: null, apendice: null, rol: null, paginas: 10, faltante: false,
  portada: false, ...extra,
})
const cap = (id: string, capitulo: number, titulo: string, extra: Partial<NodoApi> = {}) =>
  nodo(id, { tipo: 'capitulo', capitulo, titulo, rol: 'linea_base', ...extra })
const enlace = (s: string, t: string, verbo: Verbo = 'remite_a', motivo = `${s} cita ${t}`): EnlaceApi => ({ s, t, verbo, motivo })

/** Los cinco archivos del capítulo 3 de Penco: secciones A a D, la B en dos partes. */
const capitulo3 = [
  cap('3D', 3, 'Capitulo 03-Seccion D- Medio Humano Rev.0', { paginas: 140 }),
  cap('3B2', 3, 'Capitulo 03-Seccion B- Ecosistemas Terrestres Parte 2 Rev.0', { paginas: 368 }),
  cap('3A', 3, 'Capitulo 03-Seccion A- Medio Fisico Rev.0', { paginas: 239 }),
  cap('3C', 3, 'Capitulo 03-Seccion C- Patrimonio Cultural Rev.0', { paginas: 324 }),
  cap('3B1', 3, 'Capitulo 03-Seccion B- Ecosistemas Terrestres Parte 1 Rev.0', { paginas: 213 }),
]

describe('leerParte', () => {
  it('lee sección, parte y tema del nombre de archivo, sin revisión y con tildes', () => {
    expect(leerParte('Capitulo 03-Seccion B- Ecosistemas Terrestres Parte 1 Rev.0'))
      .toEqual({ letra: 'B', parte: 1, tema: 'Ecosistemas terrestres' })
    expect(leerParte('Capitulo 03-Seccion A- Medio Fisico Rev.0')).toEqual({ letra: 'A', parte: null, tema: 'Medio físico' })
  })

  it('sin sección ni parte deja solo el tema', () => {
    expect(leerParte('Capitulo 04 Prediccion y Evaluacion de Impactos Rev.0')).toEqual({
      letra: null, parte: null, tema: 'Prediccion y evaluacion de impactos',
    })
  })
})

describe('agrupar: partes de un capítulo bajo un solo nodo', () => {
  it('junta las cinco partes del capítulo 3 en un centro, ordenadas A, B1, B2, C, D', () => {
    const a = agrupar(capitulo3, [])
    expect(a.centros).toHaveLength(1)
    const c = a.centros[0]!
    expect(c.id).toBe(idCentro(3))
    expect(c.id).toBe('capitulo:3')
    expect(c.capitulo).toBe(3)
    expect(c.partes).toEqual(['3A', '3B1', '3B2', '3C', '3D'])
    expect(c.paginas).toBe(239 + 213 + 368 + 324 + 140)
    expect(c.maxPaginas).toBe(368)
    // todas las partes comparten rol: el centro se llama como el capítulo
    expect(c.rol).toBe('linea_base')
    expect(c.nombre).toBe('Cap. 3 Línea de base')
    expect([...a.partes.keys()].sort()).toEqual(['3A', '3B1', '3B2', '3C', '3D'])
    expect(a.partes.get('3A')).toEqual({ capitulo: 3, sigla: 'A', nombre: '3A Medio físico', centro: 'capitulo:3' })
    expect(a.partes.get('3B2')).toEqual({ capitulo: 3, sigla: 'B2', nombre: '3B Ecosistemas terrestres, parte 2', centro: 'capitulo:3' })
    expect(a.partes.get('3D')?.nombre).toBe('3D Medio humano')
  })

  it('un capítulo de un solo archivo no se agrupa', () => {
    const a = agrupar([cap('c4', 4, 'Capitulo 04 Prediccion de Impactos Rev.0', { rol: 'prediccion_impactos' }), ...capitulo3], [])
    expect(a.centros.map((c) => c.capitulo)).toEqual([3])
    expect(a.partes.has('c4')).toBe(false)
    expect(a.racimo.get('c4')).toBe(4)
  })

  it('con roles distintos el centro queda como "Cap. N" sin rol', () => {
    const a = agrupar([cap('x1', 7, 'Capitulo 07 Parte 1', { rol: 'medidas' }), cap('x2', 7, 'Capitulo 07 Parte 2', { rol: null })], [])
    expect(a.centros[0]).toMatchObject({ nombre: 'Cap. 7', rol: null, partes: ['x1', 'x2'] })
    expect(a.partes.get('x1')).toMatchObject({ sigla: '1', nombre: 'Cap. 7, parte 1' })
  })

  it('un capítulo faltante no cuenta como parte', () => {
    const a = agrupar([cap('a', 5, 'Capitulo 05 Parte 1'), cap('b', 5, 'Capitulo 05 Parte 2', { faltante: true })], [])
    expect(a.centros).toEqual([])
    expect(a.partes.size).toBe(0)
  })

  // Error real (agrupacion.ts:78): sin letra, la sigla es la parte o la posición; un archivo sin "Parte N" queda primero
  // con sigla "1" (posición 0 más 1) y choca con el que dice "Parte 1". Salta hasta que se corrija.
  it('las siglas de las partes de un capítulo no se repiten aunque un archivo no diga "Parte N"', () => {
    const a = agrupar([cap('base', 5, 'Capitulo 05 Linea base'), cap('p1', 5, 'Capitulo 05 Linea base Parte 1')], [])
    const siglas = [...a.partes.values()].map((p) => p.sigla)
    expect(new Set(siglas).size).toBe(siglas.length)
  })

  it('los centros salen ordenados por número de capítulo', () => {
    const a = agrupar([cap('9a', 9, 'Capitulo 09 Parte 1'), cap('9b', 9, 'Capitulo 09 Parte 2'), ...capitulo3], [])
    expect(a.centros.map((c) => c.capitulo)).toEqual([3, 9])
  })
})

describe('agrupar: racimo de cada documento y faltantes agrupados', () => {
  it('cada faltante va al racimo de su capítulo, o al del prefijo de su anexo', () => {
    const ns = [
      ...capitulo3,
      nodo('f-3C.43', { faltante: true, capitulo: 3, anexo: '3C.43' }),
      nodo('f-10.7', { faltante: true, anexo: '10.7' }),
    ]
    const a = agrupar(ns, [])
    expect(a.racimo.get('f-3C.43')).toBe(3)
    expect(a.racimo.get('f-10.7')).toBe(10)
  })

  it('un faltante sin capítulo ni anexo va con el capítulo que más lo cita; empate al de menor número', () => {
    const ns = [
      cap('c1', 1, 'Capitulo 01'), cap('c2', 2, 'Capitulo 02'), cap('c2b', 2, 'Capitulo 02 bis'),
      nodo('perdido', { faltante: true, tipo: 'otro' }), nodo('empate', { faltante: true, tipo: 'otro' }), nodo('nadie', { faltante: true }),
    ]
    const es = [enlace('c1', 'perdido'), enlace('c2', 'perdido'), enlace('c2b', 'perdido'), enlace('c2', 'empate'), enlace('c1', 'empate')]
    const a = agrupar(ns, es)
    expect(a.racimo.get('perdido')).toBe(2)
    expect(a.racimo.get('empate')).toBe(1)
    expect(a.racimo.get('nadie')).toBe(-1)
  })

  it('la disposición da un solo grupo de faltantes por racimo (rótulo "Faltan N")', () => {
    const ns = [
      ...capitulo3, cap('c10', 10, 'Capitulo 10 Normativa', { rol: 'normativa' }),
      nodo('f1', { faltante: true, capitulo: 3, anexo: '3.5' }), nodo('f2', { faltante: true, capitulo: 3, anexo: '3C.44' }),
      nodo('f3', { faltante: true, anexo: '10.13' }),
    ]
    const a = agrupar(ns, [])
    const grafo: NodoGrafo[] = ns.map((n) => ({
      ...n, nombre: n.id, r: 6, anclaX: 0, anclaY: 0, nace: null, racimo: a.racimo.get(n.id) ?? -1,
      papel: n.faltante ? 'faltante' : a.partes.has(n.id) ? 'parte' : 'doc',
    }))
    for (const c of a.centros) {
      grafo.push({ ...nodo(c.id, { tipo: 'capitulo', capitulo: c.capitulo }), nombre: c.nombre, r: 20, anclaX: 0, anclaY: 0, nace: null,
        racimo: c.capitulo, papel: 'centro', virtual: true, partes: c.partes })
    }
    const grupos = asignarAnclas(grafo)
    expect(grupos.map((g) => ({ clave: g.clave, ids: [...g.ids].sort() }))).toEqual([
      { clave: 3, ids: ['f1', 'f2'] }, { clave: 10, ids: ['f3'] },
    ])
  })
})

describe('fundirEnlaces: aristas repetidas entre el mismo par', () => {
  it('funde el mismo verbo y sentido en una arista con su cuenta y sus motivos distintos', () => {
    const es = [
      enlace('a', 'b', 'remite_a', 'pág. 3'), enlace('a', 'c'), enlace('a', 'b', 'remite_a', 'pág. 9'),
      enlace('a', 'b', 'remite_a', 'pág. 3'),
    ]
    const f = fundirEnlaces(es)
    expect(f).toHaveLength(2)
    const ab = f.find((x) => x.t === 'b')!
    expect(ab).toEqual({ clave: 'remite_a|a|b', s: 'a', t: 'b', verbo: 'remite_a', motivos: ['pág. 3', 'pág. 9'], cuenta: 3, ultimo: 3 })
    expect(f.find((x) => x.t === 'c')).toMatchObject({ cuenta: 1, ultimo: 1 })
  })

  it('remite_a y parte_de conservan el sentido; trata_tema y pas no', () => {
    const f = fundirEnlaces([
      enlace('a', 'b'), enlace('b', 'a'),
      enlace('a', 'b', 'parte_de'), enlace('b', 'a', 'parte_de'),
      enlace('b', 'a', 'trata_tema'), enlace('a', 'b', 'trata_tema'),
      enlace('a', 'b', 'pas', 'PAS 157'), enlace('b', 'a', 'pas', 'PAS 157'),
    ])
    expect(f.map((x) => [x.clave, x.cuenta])).toEqual([
      ['remite_a|a|b', 1], ['remite_a|b|a', 1], ['parte_de|a|b', 1], ['parte_de|b|a', 1], ['trata_tema|a|b', 2], ['pas|a|b', 2],
    ])
    // la arista simétrica guarda el sentido de la primera que llegó
    expect(f.find((x) => x.verbo === 'trata_tema')).toMatchObject({ s: 'b', t: 'a' })
    expect(claveEnlace({ s: 'z', t: 'a', verbo: 'pas' })).toBe(claveEnlace({ s: 'a', t: 'z', verbo: 'pas' }))
  })

  it('verbos distintos entre el mismo par no se funden', () => {
    expect(fundirEnlaces([enlace('a', 'b', 'remite_a'), enlace('a', 'b', 'trata_tema'), enlace('a', 'b', 'pas')])).toHaveLength(3)
  })

  it('el grosor crece con la cuenta y se detiene en el triple', () => {
    expect(factorCuenta(1)).toBe(1)
    expect(factorCuenta(0)).toBe(1)
    expect(factorCuenta(2)).toBeCloseTo(1.6)
    expect(factorCuenta(4)).toBeCloseTo(2.2)
    expect(factorCuenta(10_000)).toBe(3)
  })
})

describe('opacidadNivel: aristas según el nivel de detalle', () => {
  const base: NivelDetalle = { capas: CAPAS_INICIALES, activos: new Set(), ahora: 10_000, entrada: 500 }
  const arista = (verbo: Verbo, nace: number | null = null) => ({ verbo, s: 'a', t: 'b', nace })

  it('por defecto solo se ve la estructura (parte_de)', () => {
    expect([...CAPAS_INICIALES]).toEqual(['parte_de'])
    expect(opacidadNivel(arista('parte_de'), base)).toBe(1)
    for (const v of ['remite_a', 'trata_tema', 'pas'] as Verbo[]) expect(opacidadNivel(arista(v), base)).toBe(0)
  })

  it('al seleccionar un documento se ven todas sus aristas, desde y hacia él', () => {
    const n = { ...base, activos: new Set(['b']) }
    expect(opacidadNivel(arista('remite_a'), n)).toBe(1)
    expect(opacidadNivel({ ...arista('pas'), s: 'b', t: 'c' }, n)).toBe(1)
    expect(opacidadNivel({ ...arista('remite_a'), s: 'x', t: 'y' }, n)).toBe(0)
  })

  it('una capa encendida en la leyenda se ve sin seleccionar', () => {
    expect(opacidadNivel(arista('trata_tema'), { ...base, capas: new Set<Verbo>(['parte_de', 'trata_tema']) })).toBe(1)
    expect(opacidadNivel(arista('parte_de'), { ...base, capas: new Set<Verbo>() })).toBe(0)
  })

  it('una arista recién llegada de capa apagada se dibuja, queda y se desvanece', () => {
    const nace = base.ahora
    expect(opacidadNivel(arista('remite_a', nace), base)).toBe(1)
    expect(opacidadNivel(arista('remite_a', nace - base.entrada), base)).toBe(1)
    expect(opacidadNivel(arista('remite_a', nace - base.entrada - DESVANECE / 2), base)).toBeCloseTo(0.5)
    expect(opacidadNivel(arista('remite_a', nace - base.entrada - DESVANECE), base)).toBe(0)
    expect(opacidadNivel(arista('remite_a', nace - base.entrada - DESVANECE * 3), base)).toBe(0)
  })
})

describe('Penco (muestra real recortada del EIA seia-2161730166)', () => {
  const { nodes, links } = grafoPenco
  const a = agrupar(nodes, links)

  it('el capítulo 3 queda como un solo nodo con sus cinco partes; los demás capítulos no se agrupan', () => {
    expect(a.centros).toHaveLength(1)
    const c = a.centros[0]!
    expect(c).toMatchObject({ id: 'capitulo:3', capitulo: 3, nombre: 'Cap. 3 Línea de base', paginas: 1284, maxPaginas: 368 })
    expect(c.partes.map((id) => a.partes.get(id)?.sigla)).toEqual(['A', 'B1', 'B2', 'C', 'D'])
    expect(c.partes.map((id) => a.partes.get(id)?.nombre)).toEqual([
      '3A Medio físico', '3B Ecosistemas terrestres, parte 1', '3B Ecosistemas terrestres, parte 2', '3C Patrimonio cultural',
      '3D Medio humano',
    ])
  })

  it('todos los faltantes caen en el racimo de su capítulo', () => {
    const falt = nodes.filter((n) => n.faltante)
    expect(falt.length).toBeGreaterThan(0)
    for (const n of falt) expect(a.racimo.get(n.id)).toBe(n.capitulo)
  })

  it('sin repetidas, fundir no pierde aristas; con la ingesta repetida, cada arista cuenta 2', () => {
    expect(fundirEnlaces(links)).toHaveLength(new Set(links.map(claveEnlace)).size)
    const dobles = fundirEnlaces([...links, ...links])
    expect(dobles).toHaveLength(new Set(links.map(claveEnlace)).size)
    expect(dobles.every((f) => f.cuenta === 2 && f.motivos.length >= 1)).toBe(true)
  })

  it('en reposo solo se ven las aristas parte_de; al elegir el centro del capítulo 3 aparecen las de sus partes', () => {
    const fundidas = fundirEnlaces(links)
    const reposo: NivelDetalle = { capas: CAPAS_INICIALES, activos: new Set(), ahora: 0, entrada: 0 }
    const visibles = fundidas.filter((f) => opacidadNivel({ ...f, nace: null }, reposo) > 0)
    expect(visibles.length).toBeGreaterThan(0)
    expect(visibles.length).toBeLessThan(fundidas.length / 2)
    expect(visibles.every((f) => f.verbo === 'parte_de')).toBe(true)
    // la escena marca como activos el centro y sus partes al elegir un capítulo agrupado
    const c = a.centros[0]!
    const elegido = { ...reposo, activos: new Set([c.id, ...c.partes]) }
    const conCap3 = fundidas.filter((f) => opacidadNivel({ ...f, nace: null }, elegido) > 0)
    expect(conCap3.length).toBeGreaterThan(visibles.length)
    expect(conCap3.some((f) => f.verbo === 'remite_a' && c.partes.includes(f.s))).toBe(true)
  })
})
