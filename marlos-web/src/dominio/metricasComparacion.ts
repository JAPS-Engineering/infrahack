/* Métricas globales de la Comparación a ciegas: sumas sobre los organismos con juicio, nunca promedios de porcentajes. */
import type { MetricasOrganismo } from '../api/tipos'

/** Clases del juez para lo que dijo Argos; el resumen las trae aunque el tipo de la API todavía no las declare. */
export interface ClasesJuez {
  acierto_r1?: number
  anticipa_posterior?: number
  valida_no_levantada?: number
  fuera_de_competencia?: number
  dudosa?: number
}

export type MetricasJuzgadas = MetricasOrganismo & { clases?: ClasesJuez }

export interface MetricasComparacion {
  /** Organismos con juicio y al menos una observación real, ordenados por observaciones reales. */
  evaluados: string[]
  cobertura: { completas: number; parciales: number; cubiertas: number; base: number; proporcion: number | null }
  precision: { aciertos: number; anticipa: number; validas: number; utiles: number; base: number; proporcion: number | null }
  organismos: { revisados: number; observaron: number; proporcion: number | null }
  alcance: { reales: number; total: number; proporcion: number | null }
}

const n = (x: number | null | undefined) => (typeof x === 'number' && Number.isFinite(x) ? x : 0)
const razon = (a: number, b: number) => (b > 0 ? a / b : null)

/**
 * Cobertura ponderada: (completas + 0,5 parciales) sobre la suma de n_real de los evaluados.
 * Precisión útil: (acierto_r1 + anticipa_posterior + valida_no_levantada) sobre la suma de n_sim.
 * Un organismo sin clases pero con precision_util aporta su precisión escalada a n_sim; sin ninguna de las dos no entra
 * en la base de precisión (no hay juicio que sumar).
 */
export function metricasComparacion(reales: Record<string, number>, evaluacion: Record<string, MetricasJuzgadas>): MetricasComparacion {
  const evaluados = Object.entries(evaluacion).filter(([, m]) => n(m?.n_real) > 0)
    .sort(([a, x], [b, y]) => y.n_real - x.n_real || a.localeCompare(b, 'es'))
  let completas = 0, parciales = 0, baseCob = 0, aciertos = 0, anticipa = 0, validas = 0, utilesSinClase = 0, basePrec = 0
  for (const [, m] of evaluados) {
    completas += n(m.completas)
    parciales += n(m.parciales)
    baseCob += n(m.n_real)
    if (m.clases) {
      aciertos += n(m.clases.acierto_r1)
      anticipa += n(m.clases.anticipa_posterior)
      validas += n(m.clases.valida_no_levantada)
      basePrec += n(m.n_sim)
    } else if (m.precision_util != null) {
      utilesSinClase += Math.round((n(m.precision_util) / 100) * n(m.n_sim))
      basePrec += n(m.n_sim)
    }
  }
  const cubiertas = completas + 0.5 * parciales
  const utiles = aciertos + anticipa + validas + utilesSinClase
  const observaron = Object.values(reales).filter((x) => x > 0).length
  const total = Object.values(reales).reduce((s, x) => s + n(x), 0)
  const revisados = evaluados.length
  return {
    evaluados: evaluados.map(([e]) => e),
    cobertura: { completas, parciales, cubiertas, base: baseCob, proporcion: razon(cubiertas, baseCob) },
    precision: { aciertos, anticipa, validas, utiles, base: basePrec, proporcion: razon(utiles, basePrec) },
    organismos: { revisados, observaron, proporcion: razon(revisados, observaron) },
    alcance: { reales: baseCob, total, proporcion: razon(baseCob, total) },
  }
}

/** 0,4512 da "45 %" con espacio duro antes del signo, para que no quede solo en otra línea; null da null. */
export function porcentaje(p: number | null): string | null {
  return p == null ? null : `${Math.round(p * 100)}\u00a0%`
}
