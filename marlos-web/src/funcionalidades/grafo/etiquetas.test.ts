import { describe, expect, it } from 'vitest'
import { cajaEn, recortarEtiqueta, ubicarEtiquetas, type Caja, type Candidata, type Lado, type Obstaculo } from './etiquetas'

const SEP = 2
const cand = (id: string, x: number, y: number, prioridad: number, lados: Lado[] = ['der'], extra: Partial<Candidata> = {}): Candidata =>
  ({ id, x, y, r: 5, ancho: 40, alto: 10, prioridad, lados, ...extra })
const chocan = (a: Caja, b: Caja) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1

describe('cajaEn', () => {
  it('pone la caja a la distancia del borde del nodo más la separación, en cada lado', () => {
    const c = cand('a', 100, 50, 1)
    expect(cajaEn(c, 'der', SEP)).toEqual({ x0: 107, y0: 45, x1: 147, y1: 55 })
    expect(cajaEn(c, 'izq', SEP)).toEqual({ x0: 53, y0: 45, x1: 93, y1: 55 })
    expect(cajaEn(c, 'abajo', SEP)).toEqual({ x0: 80, y0: 57, x1: 120, y1: 67 })
    expect(cajaEn(c, 'arriba', SEP)).toEqual({ x0: 80, y0: 33, x1: 120, y1: 43 })
  })
})

describe('ubicarEtiquetas: sin choques entre etiquetas', () => {
  it('si dos chocan y la de menor prioridad no tiene otro lado, se oculta', () => {
    const r = ubicarEtiquetas([cand('baja', 0, 0, 10), cand('alta', 0, 2, 60)], [], SEP)
    expect(r.map((u) => u.id)).toEqual(['alta'])
  })

  it('la de menor prioridad se desplaza al siguiente lado libre', () => {
    const r = ubicarEtiquetas([cand('baja', 0, 0, 10, ['der', 'izq']), cand('alta', 0, 2, 60)], [], SEP)
    expect(r).toEqual([
      { id: 'alta', lado: 'der', caja: { x0: 7, y0: -3, x1: 47, y1: 7 } },
      { id: 'baja', lado: 'izq', caja: { x0: -47, y0: -5, x1: -7, y1: 5 } },
    ])
  })

  it('el orden de entrada no importa: manda la prioridad, luego el radio y luego el id', () => {
    const entrada = [cand('b', 0, 0, 30), cand('a', 0, 0, 30), cand('grande', 0, 0, 30, ['der'], { r: 5 + 1e-9 })]
    expect(ubicarEtiquetas(entrada, [], SEP).map((u) => u.id)).toEqual(['grande'])
    expect(ubicarEtiquetas(entrada.slice(0, 2), [], SEP).map((u) => u.id)).toEqual(['a'])
    expect(ubicarEtiquetas([...entrada.slice(0, 2)].reverse(), [], SEP).map((u) => u.id)).toEqual(['a'])
  })

  it('dos etiquetas que solo se tocan en el borde no chocan', () => {
    // 'b' a 10 de alto bajo 'a': sus cajas comparten el borde y = 5
    const r = ubicarEtiquetas([cand('a', 0, 0, 50), cand('b', 0, 10, 10)], [], SEP)
    expect(r.map((u) => u.id)).toEqual(['a', 'b'])
  })
})

describe('ubicarEtiquetas: nodos y bordes del lienzo', () => {
  it('una etiqueta no tapa otro nodo: prueba el lado siguiente', () => {
    const obst: Obstaculo[] = [{ id: 'a', x: 0, y: 0, r: 5 }, { id: 'vecino', x: 25, y: 0, r: 5 }]
    const r = ubicarEtiquetas([cand('a', 0, 0, 10, ['der', 'izq'])], obst, SEP)
    expect(r.map((u) => u.lado)).toEqual(['izq'])
  })

  it('ignora su propio nodo y los satélites que caen dentro de su radio (partes de un capítulo agrupado)', () => {
    // centro de radio 30 con una parte a 28 que asoma hasta 34: la caja derecha empieza en 32
    const obst: Obstaculo[] = [{ id: 'centro', x: 0, y: 0, r: 30 }, { id: 'parte', x: 28, y: 0, r: 6 }]
    const conPartes = ubicarEtiquetas([cand('centro', 0, 0, 60, ['der', 'izq'], { r: 30 })], obst, SEP)
    expect(conPartes.map((u) => u.lado)).toEqual(['der'])
    // con un radio menor la misma parte queda fuera de su radio y sí estorba
    const sinPartes = ubicarEtiquetas([cand('centro', 0, 0, 10, ['der', 'izq'], { r: 20 })], obst, SEP)
    expect(sinPartes.map((u) => u.lado)).toEqual(['izq'])
  })

  it('una etiqueta que se saldría del lienzo prueba el lado siguiente', () => {
    const limites: Caja = { x0: -100, y0: -100, x1: 30, y1: 100 }
    const r = ubicarEtiquetas([cand('borde', 0, 0, 10, ['der', 'izq', 'abajo'])], [], SEP, limites)
    expect(r.map((u) => u.lado)).toEqual(['izq'])
  })

  it('si ningún lado sirve y no es forzada, no se dibuja', () => {
    const obst: Obstaculo[] = [{ id: 'v1', x: 25, y: 0, r: 5 }, { id: 'v2', x: -25, y: 0, r: 5 }]
    expect(ubicarEtiquetas([cand('a', 0, 0, 50, ['der', 'izq'])], obst, SEP)).toEqual([])
  })
})

describe('ubicarEtiquetas: forzadas (resaltado, foco, puntero, centros de capítulo)', () => {
  it('una forzada tapada solo por nodos va igual al primer lado que cabe en el lienzo', () => {
    const obst: Obstaculo[] = [{ id: 'v1', x: 25, y: 0, r: 5 }, { id: 'v2', x: -25, y: 0, r: 5 }]
    const limites: Caja = { x0: -100, y0: -100, x1: 30, y1: 100 }
    const r = ubicarEtiquetas([cand('f', 0, 0, 70, ['der', 'izq'], { forzada: true })], obst, SEP, limites)
    expect(r.map((u) => u.lado)).toEqual(['izq'])
  })

  it('una forzada bajo 90 no pisa una etiqueta ya puesta', () => {
    const r = ubicarEtiquetas([cand('alta', 0, 2, 100), cand('f', 0, 0, 70, ['der'], { forzada: true })], [], SEP)
    expect(r.map((u) => u.id)).toEqual(['alta'])
  })

  it('una forzada de prioridad 90 o más se dibuja aunque pise otra', () => {
    const r = ubicarEtiquetas([cand('alta', 0, 2, 100), cand('leido', 0, 0, 90, ['der'], { forzada: true })], [], SEP)
    expect(r.map((u) => u.id)).toEqual(['alta', 'leido'])
  })
})

describe('ubicarEtiquetas en un grafo grande', () => {
  it('con 150 candidatas apretadas, ninguna etiqueta puesta choca con otra y la de mayor prioridad siempre está', () => {
    // generador determinista: el resultado no depende de la corrida
    let semilla = 7
    const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647 }
    const lados: Lado[] = ['der', 'izq', 'abajo', 'arriba']
    const cs = Array.from({ length: 150 }, (_, i) => cand(`n${i}`, azar() * 400, azar() * 300, Math.floor(azar() * 89), lados,
      { r: 3 + azar() * 6, ancho: 30 + azar() * 60, alto: 11 }))
    cs.push(cand('elegido', 200, 150, 100, lados, { forzada: true }))
    const obst = cs.map((c) => ({ id: c.id, x: c.x, y: c.y, r: c.r }))
    const r = ubicarEtiquetas(cs, obst, SEP, { x0: -50, y0: -50, x1: 450, y1: 350 })
    expect(r[0]?.id).toBe('elegido')
    expect(r.length).toBeGreaterThan(10)
    expect(r.length).toBeLessThan(cs.length)
    for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) expect(chocan(r[i]!.caja, r[j]!.caja)).toBe(false)
    expect(new Set(r.map((u) => u.id)).size).toBe(r.length)
  })
})

describe('recortarEtiqueta', () => {
  it('quita la revisión del final y deja entera la que cabe', () => {
    expect(recortarEtiqueta('Cap. 4 Predicción de impactos Rev.0', 34)).toBe('Cap. 4 Predicción de impactos')
    expect(recortarEtiqueta('An. 3.8 Flora rev 2.F', 34)).toBe('An. 3.8 Flora')
  })

  it('recorta la larga con puntos suspensivos sin pasar el máximo ni dejar un espacio antes', () => {
    const t = recortarEtiqueta('An. 3A.10 Riesgos geológicos y geomorfológicos', 18)
    expect(t).toBe('An. 3A.10 Riesgos…')
    expect(t.length).toBeLessThanOrEqual(18)
  })
})

describe('ubicarEtiquetas: forzada sin lado libre', () => {
  it('va al lado que tapa menos nodos, no al primero de la lista', () => {
    // a la derecha tapa dos nodos y a la izquierda uno: se queda a la izquierda
    const obst: Obstaculo[] = [{ id: 'd1', x: 20, y: 0, r: 3 }, { id: 'd2', x: 35, y: 0, r: 3 }, { id: 'i1', x: -20, y: 0, r: 3 }]
    const [u] = ubicarEtiquetas([cand('cap', 0, 0, 60, ['der', 'izq'], { forzada: true })], obst, SEP)
    expect(u?.lado).toBe('izq')
  })
})
