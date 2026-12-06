/* Evaluación y oficios reales (404 = sin evaluación todavía). Centro, columna izquierda y derecha comparten la petición. */
import { useEffect, useState } from 'react'
import { api, ErrorApi } from '../../api/cliente'
import type { DetalleEvaluacion, Evaluacion } from '../../api/tipos'

export type DatosComparacion = { estado: 'cargando' } | { estado: 'sin-evaluacion'; mensaje: string }
  | { estado: 'listo'; evaluacion: Evaluacion; reales: Record<string, number> }

const cache = new Map<string, Promise<DatosComparacion>>()

function pedir(p: string, c: string): Promise<DatosComparacion> {
  const clave = `${p}/${c}`
  if (!cache.has(clave)) {
    cache.set(clave, Promise.all([api.evaluacion(p, c), api.reales(p, c).catch(() => ({}))])
      .then(([evaluacion, reales]) => ({ estado: 'listo' as const, evaluacion, reales }))
      .catch((e: unknown) => {
        cache.delete(clave)
        if (e instanceof ErrorApi && e.estado === 404) return { estado: 'sin-evaluacion' as const, mensaje: e.message }
        throw e
      }))
  }
  return cache.get(clave)!
}

export function useComparacion(p: string, c: string): DatosComparacion {
  const [d, setD] = useState<DatosComparacion>({ estado: 'cargando' })
  useEffect(() => {
    let vivo = true
    pedir(p, c).then((x) => vivo && setD(x)).catch((e: Error) => vivo && setD({ estado: 'sin-evaluacion', mensaje: e.message }))
    return () => { vivo = false }
  }, [p, c])
  return d
}

export function useDetalleEvaluacion(p: string, c: string, entidad: string | null): DetalleEvaluacion | null | 'sin' {
  const [d, setD] = useState<{ e: string; v: DetalleEvaluacion | 'sin' } | null>(null)
  useEffect(() => {
    if (!entidad) return
    let vivo = true
    api.detalleEvaluacion(p, c, entidad).then((v) => vivo && setD({ e: entidad, v })).catch(() => vivo && setD({ e: entidad, v: 'sin' }))
    return () => { vivo = false }
  }, [p, c, entidad])
  return d && d.e === entidad ? d.v : null
}
