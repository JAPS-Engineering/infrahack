/* Cifras de la Comparación a ciegas, todas desde los mismos datos que la tabla. */
import type { Evaluacion, MetricasOrganismo, Organismo } from '../../api/tipos'

export type EnCorrida = 'revisado' | 'sugerido' | 'no-sugerido'

export interface FilaComparacion { entidad: string; enCorrida: EnCorrida; reales: number; metricas: MetricasOrganismo | null }

export interface ResumenComparacion {
  filas: FilaComparacion[]
  totalReales: number
  organismosConOficio: number
  sugeridos: number
  sugeridosConOficio: number
  sugeridosSinOficio: string[]
  faltaron: { entidad: string; reales: number }[]
  desdeSugeridos: number
  coberturaRevisados: number | null
  revisadosEvaluados: string[]
  titular: string
}

const lista = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`)

export function resumirComparacion(reales: Record<string, number>, evaluacion: Evaluacion, organismos: Organismo[], revisados: string[]): ResumenComparacion {
  const sugeridos = organismos.filter((o) => o.sugerido).map((o) => o.entidad)
  const nombres = [...new Set([...Object.keys(reales), ...revisados, ...sugeridos])]
  const enCorrida = (e: string): EnCorrida => (revisados.includes(e) ? 'revisado' : sugeridos.includes(e) ? 'sugerido' : 'no-sugerido')
  const filas = nombres.map((e) => ({ entidad: e, enCorrida: enCorrida(e), reales: reales[e] ?? 0, metricas: evaluacion[e] ?? null }))
    .sort((a, b) => b.reales - a.reales || a.entidad.localeCompare(b.entidad, 'es'))
  const totalReales = filas.reduce((n, f) => n + f.reales, 0)
  const faltaron = filas.filter((f) => !sugeridos.includes(f.entidad) && f.reales > 0).map((f) => ({ entidad: f.entidad, reales: f.reales }))
  const desdeSugeridos = sugeridos.reduce((n, e) => n + (reales[e] ?? 0), 0)
  const evaluados = filas.filter((f) => f.metricas && f.metricas.n_real > 0)
  const pesoCub = evaluados.reduce((n, f) => n + (f.metricas!.completas ?? 0) + 0.5 * (f.metricas!.parciales ?? 0), 0)
  const baseCub = evaluados.reduce((n, f) => n + f.metricas!.n_real, 0)
  const importantes = faltaron.filter((f) => f.reales >= totalReales * 0.05).map((f) => f.entidad)
  const bien = totalReales > 0 && desdeSugeridos / totalReales >= 0.75
  const titular = !totalReales ? 'Sin oficios reales para comparar.'
    : !faltaron.length ? 'La lista sugerida incluyó a todos los organismos que observaron.'
    : bien ? importantes.length ? `La lista sugerida omitió a ${lista(importantes)}.` : 'La lista sugerida cubrió la mayoría de las observaciones.'
    : `La lista sugerida omitió a ${lista(faltaron.map((f) => f.entidad))}.`
  return {
    filas, totalReales, organismosConOficio: filas.filter((f) => f.reales > 0).length, sugeridos: sugeridos.length,
    sugeridosConOficio: sugeridos.filter((e) => (reales[e] ?? 0) > 0).length,
    sugeridosSinOficio: sugeridos.filter((e) => !(reales[e] ?? 0)), faltaron, desdeSugeridos,
    coberturaRevisados: baseCub ? pesoCub / baseCub : null, revisadosEvaluados: evaluados.map((f) => f.entidad), titular,
  }
}
