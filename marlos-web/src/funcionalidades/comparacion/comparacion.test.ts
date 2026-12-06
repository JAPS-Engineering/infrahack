import { expect, it } from 'vitest'
import { resumirComparacion } from './comparacion'

/* Datos reales de Cardenilla: oficios de ronda 1 y la evaluación de la corrida inkling. */
const reales = { DGA: 66, DOH: 41, SERNAGEOMIN: 29, 'SEREMI MMA': 19, CONAF: 17, SAG: 15, 'SEREMI MOP': 9, CMN: 8,
  'SEREMI Agricultura': 7, Municipalidad: 5, 'SEREMI Salud': 4, CONADI: 3, 'SEREMI Transportes': 2, GORE: 1 }
const sug = ['SAG', 'SERNAGEOMIN', 'SEREMI Salud', 'DGA', 'GORE', 'Municipalidad', 'SEREMI MMA', 'CMN', 'CONAF', 'SEREMI MINVU', 'SEREMI Agricultura', 'SEREMI MOP']
const organismos = [...sug.map((entidad) => ({ entidad, puntaje: 0.5, motivos: [], sugerido: true })),
  ...['SEREMI Transportes', 'DOH', 'CONADI'].map((entidad) => ({ entidad, puntaje: 0.4, motivos: [], sugerido: false }))]
const evaluacion = {
  DGA: { n_real: 66, n_sim: 45, completas: 6, parciales: 58, no: 2, cobertura_ponderada: 53, precision_util: 100 },
  SAG: { n_real: 15, n_sim: 55, completas: 0, parciales: 9, no: 6, cobertura_ponderada: 30, precision_util: 100 },
  SERNAGEOMIN: { n_real: 29, n_sim: 62, completas: 5, parciales: 20, no: 4, cobertura_ponderada: 51.7, precision_util: 100 },
}

it('cuadra las cifras de la comparación con la tabla', () => {
  const r = resumirComparacion(reales, evaluacion, organismos, ['SAG', 'DGA', 'SERNAGEOMIN'])
  expect(r.totalReales).toBe(226)
  expect(r.organismosConOficio).toBe(14)
  expect([r.sugeridosConOficio, r.sugeridos]).toEqual([11, 12])
  expect(r.sugeridosSinOficio).toEqual(['SEREMI MINVU'])
  expect(r.desdeSugeridos).toBe(180)
  expect(r.faltaron.map((f) => f.entidad)).toEqual(['DOH', 'CONADI', 'SEREMI Transportes'])
  expect(r.titular).toBe('La lista sugerida omitió a DOH.')
  expect(r.coberturaRevisados).toBeCloseTo((6 + 29 + 4.5 + 5 + 10) / 110)
  expect(r.filas.find((f) => f.entidad === 'SEREMI MINVU')).toMatchObject({ reales: 0, enCorrida: 'sugerido' })
  expect(r.filas.reduce((n, f) => n + f.reales, 0)).toBe(r.totalReales)
})

it('cuenta a quienes estaban en la lista sugerida aunque el operador haya revisado a otros', () => {
  const r = resumirComparacion({ SAG: 70, CONAF: 30 }, {}, [
    { entidad: 'SAG', puntaje: 1, motivos: [], sugerido: true },
    { entidad: 'CONAF', puntaje: 0, motivos: [], sugerido: false },
  ], ['CONAF'])
  expect(r.desdeSugeridos).toBe(70)
  expect(r.faltaron).toEqual([{ entidad: 'CONAF', reales: 30 }])
  expect(r.filas.find((f) => f.entidad === 'CONAF')?.enCorrida).toBe('revisado')
})
