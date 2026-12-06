import { describe, expect, it } from 'vitest'
import type { IteracionArgos } from '../api/tiposArgos'
import datos from './__fixtures__/iteracion-penco.json'
import { avanzar, estadoEn, etapaEn, inicioAnterior, inicioSiguiente, mmss, observacionesAbiertas, observacionesResueltas } from './iteracion'

const it_ = datos as unknown as IteracionArgos
const abiertas = (t: number) => observacionesAbiertas(estadoEn(it_, t)).map((o) => o.n).sort((a, b) => a - b)
const resueltas = (t: number) => observacionesResueltas(estadoEn(it_, t)).map((o) => o.n).sort((a, b) => a - b)

describe('iteración de Penco (iteracion.json real de Argos)', () => {
  it('t = 0: entra el EIA con sus cuatro documentos y nada más', () => {
    const s = estadoEn(it_, 0)
    expect(s.aplicados).toBe(1)
    expect(s.etapa).toBe(0)
    expect(s.version).toBe(0)
    expect(Object.keys(s.nodos).sort()).toEqual(['anexo-5-2', 'cartografia-eia', 'eia', 'eia-cap01', 'pas149-anexo-10-11'])
    expect(s.nodos['anexo-5-2']!.inferido).toBe(true)
    expect(s.aristas).toHaveLength(4)
    expect(s.marcas).toHaveLength(0)
    expect(Object.keys(s.observaciones)).toHaveLength(0)
  })

  it('t = 40: entra la Adenda 1; las ocho observaciones del ICSARA 1 siguen abiertas', () => {
    const s = estadoEn(it_, 40)
    expect(s.etapa).toBe(2)
    expect(s.version).toBe(1)
    expect(s.cargados).toEqual(['c3', 'c4'])
    expect(abiertas(40)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(resueltas(40)).toEqual([])
    // la corta de plantaciones (N.º 6) no tiene objeto en el mapa: no deja marca
    expect(s.marcas.map((m) => m.id)).not.toContain('obs:conaf-6')
    expect(s.marcas).toHaveLength(7)
    expect(s.encuadre).toEqual(['camino:adenda-10'])
    expect(s.cauces).toBe(true)
    expect(s.nodos['org:TITULAR']?.tipo).toBe('titular')
    expect(s.nodos['adenda-1']?.inferido).toBe(true)
  })

  it('t = 63: la Adenda 2 aplica la propuesta y resuelve la N.º 9', () => {
    const s = estadoEn(it_, 63)
    expect(s.etapa).toBe(4)
    expect(s.version).toBe(2)
    expect(s.aplicado).toBe(true)
    expect(s.observaciones['obs:conaf-9']).toMatchObject({ resueltaEn: 63, conPropuesta: true })
    expect(s.observaciones['obs:conaf-2']?.conPropuesta).toBe(false)
    expect(resueltas(63)).toEqual([2, 3, 4, 7, 9])
    expect(abiertas(63)).toEqual([1, 5, 6, 8])
    expect(s.nodos['adenda-1']?.inferido).toBe(false)
    expect(s.rca).toBe(false)
  })

  it('t = 80: RCA favorable, todas resueltas', () => {
    const s = estadoEn(it_, 80)
    expect(s.etapa).toBe(5)
    expect(s.rca).toBe(true)
    expect(s.aplicados).toBe(it_.eventos.length)
    expect(abiertas(80)).toEqual([])
    expect(resueltas(80)).toHaveLength(9)
    expect(s.marcas.every((m) => m.resueltaEn != null)).toBe(true)
  })

  it('retroceder recalcula desde 0 y da el mismo estado', () => {
    const fin = estadoEn(it_, 80)
    expect(avanzar(fin, it_, 63)).toEqual(estadoEn(it_, 63))
    expect(avanzar(fin, it_, 12)).toEqual(estadoEn(it_, 12))
    // avanzar por tramos llega al mismo lugar que de una vez
    const porTramos = [10, 30, 52, 63].reduce((s, t) => avanzar(s, it_, t), estadoEn(it_, 0))
    expect(porTramos).toEqual(estadoEn(it_, 63))
  })

  it('reloj y etapas', () => {
    expect(mmss(63.6)).toBe('1:03')
    expect(etapaEn(it_, 59.9)).toBe(3)
    expect(inicioSiguiente(it_, 63)).toBe(70)
    expect(inicioAnterior(it_, 63)).toBe(60)
    expect(inicioAnterior(it_, 60)).toBe(52)
    expect(inicioSiguiente(it_, 75)).toBe(80)
  })
})
