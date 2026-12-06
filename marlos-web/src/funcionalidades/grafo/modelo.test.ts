import { describe, expect, it } from 'vitest'
import { fuenteNumero, PISO_NUMERO, PISO_RADIO, radioDibujado } from './modelo'

const base = { tipo: 'capitulo' as const, faltante: false, portada: false }

describe('radioDibujado: piso en pantalla para capítulos, centros y partes', () => {
  it('con el grafo alejado, un capítulo no baja de 9 px en pantalla', () => {
    const k = 0.5
    expect(radioDibujado({ ...base, r: 10 }, k) * k).toBeCloseTo(PISO_RADIO)
    expect(radioDibujado({ ...base, r: 30 }, k)).toBe(30)
  })
  it('vale también para el centro de un capítulo agrupado y sus partes', () => {
    expect(radioDibujado({ ...base, r: 8, virtual: true }, 0.5)).toBe(18)
    expect(radioDibujado({ ...base, r: 8, papel: 'parte' }, 0.5)).toBe(18)
  })
  it('los anexos y faltantes conservan su radio', () => {
    expect(radioDibujado({ ...base, tipo: 'anexo', r: 7 }, 0.5)).toBe(7)
    expect(radioDibujado({ ...base, faltante: true, r: 6 }, 0.5)).toBe(6)
  })
  it('acercado, el piso no cambia nada', () => {
    expect(radioDibujado({ ...base, r: 12 }, 2)).toBe(12)
  })
})

describe('fuenteNumero', () => {
  it('el número no baja de 10 px en pantalla y crece con el círculo', () => {
    expect(fuenteNumero(10, 0.5) * 0.5).toBeCloseTo(PISO_NUMERO)
    expect(fuenteNumero(40, 1)).toBeCloseTo(28.8)
  })
})
