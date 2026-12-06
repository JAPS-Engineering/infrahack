import { describe, expect, it } from 'vitest'
import { metricasComparacion, porcentaje } from './metricasComparacion'

/* Reales de ronda 1 y juicio de CONAF de la corrida inkling de Penco (juez Claude). */
const reales = { Municipalidad: 67, SAG: 64, 'SEREMI Salud': 44, 'SEREMI MMA': 43, CONAF: 40, DGA: 31, SERNAGEOMIN: 28, GORE: 25,
  'SEREMI Agricultura': 24, Vialidad: 23, 'SEREMI MINVU': 14, DOH: 12, CMN: 9, CONADI: 6, 'SEREMI Transportes': 5, SUBPESCA: 5,
  'SEREMI MOP': 3, SERNATUR: 3, 'SEREMI Energia': 2, SEC: 1 }
const conaf = { n_real: 40, n_sim: 146, completas: 11, parciales: 14, no: 15, cobertura_ponderada: 45, precision_util: 51.4,
  clases: { acierto_r1: 49, dudosa: 40, fuera_de_competencia: 31, valida_no_levantada: 26 } }

describe('metricasComparacion', () => {
  it('un organismo: cuadra con su propio resumen', () => {
    const m = metricasComparacion(reales, { CONAF: conaf })
    expect(m.evaluados).toEqual(['CONAF'])
    expect(m.cobertura).toEqual({ completas: 11, parciales: 14, cubiertas: 18, base: 40, proporcion: 0.45 })
    expect(m.precision).toMatchObject({ aciertos: 49, anticipa: 0, validas: 26, utiles: 75, base: 146 })
    expect(porcentaje(m.precision.proporcion)).toBe('51 %')
    expect(m.organismos).toEqual({ revisados: 1, observaron: 20, proporcion: 0.05 })
    expect(m.alcance).toMatchObject({ reales: 40, total: 449 })
    expect(porcentaje(m.alcance.proporcion)).toBe('9 %')
  })

  it('varios: suma numeradores y bases, no promedia porcentajes', () => {
    const dga = { n_real: 31, n_sim: 10, completas: 10, parciales: 0, cobertura_ponderada: 32.3, precision_util: 90,
      clases: { acierto_r1: 6, anticipa_posterior: 2, valida_no_levantada: 1, dudosa: 1 } }
    const sag = { n_real: 64, n_sim: 20, completas: 0, parciales: 8, cobertura_ponderada: 6.3, precision_util: 50 } // sin clases
    const m = metricasComparacion(reales, { CONAF: conaf, DGA: dga, SAG: sag })
    expect(m.evaluados).toEqual(['SAG', 'CONAF', 'DGA'])
    expect(m.cobertura.cubiertas).toBe(11 + 7 + 10 + 4)
    expect(m.cobertura.base).toBe(135)
    expect(m.cobertura.proporcion).toBeCloseTo(32 / 135)
    expect(m.precision.utiles).toBe(75 + 9 + 10)
    expect(m.precision.base).toBe(176)
    expect(m.organismos.revisados).toBe(3)
    expect(m.alcance.proporcion).toBeCloseTo(135 / 449)
  })

  it('sin evaluados: proporciones nulas, nunca 0 %', () => {
    const m = metricasComparacion(reales, { CONAF: { ...conaf, n_real: 0 } })
    expect(m.evaluados).toEqual([])
    expect(m.cobertura.proporcion).toBeNull()
    expect(m.precision.proporcion).toBeNull()
    expect(m.organismos).toEqual({ revisados: 0, observaron: 20, proporcion: 0 })
    expect(m.alcance.proporcion).toBe(0)
    expect(porcentaje(null)).toBeNull()
    expect(metricasComparacion({}, {}).alcance.proporcion).toBeNull()
  })

  it('n_sim en 0: la precisión queda sin base y no divide por cero', () => {
    const m = metricasComparacion(reales, { CONAF: { ...conaf, n_sim: 0, clases: {} } })
    expect(m.precision).toMatchObject({ utiles: 0, base: 0, proporcion: null })
    expect(m.cobertura.proporcion).toBe(0.45)
  })
})
