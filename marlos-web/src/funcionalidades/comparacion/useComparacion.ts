/* La comparación necesita tanto el juicio del revisor como el inventario de los oficios reales. */
import { useEffect, useState } from 'react'
import { api, ErrorApi } from '../../api/cliente'
import type { DetalleEvaluacion, Evaluacion } from '../../api/tipos'

type DatosComparacion = { estado: 'cargando' | 'sin-evaluacion' | 'error' }
  | { estado: 'listo'; evaluacion: Evaluacion; reales: Record<string, number> }

export async function leerComparacion(p: string, c: string): Promise<DatosComparacion> {
  let evaluacion: Evaluacion
  try {
    evaluacion = await api.evaluacion(p, c)
  } catch (e) {
    if (e instanceof ErrorApi && e.estado === 404) return { estado: 'sin-evaluacion' }
    throw e
  }
  return { estado: 'listo', evaluacion, reales: await api.reales(p, c) }
}

export function useComparacion(p: string, c: string): DatosComparacion {
  const [d, setD] = useState<DatosComparacion>({ estado: 'cargando' })
  useEffect(() => {
    let vivo = true
    leerComparacion(p, c).then((x) => vivo && setD(x)).catch(() => vivo && setD({ estado: 'error' }))
    return () => { vivo = false }
  }, [p, c])
  return d
}

export function useDetalleEvaluacion(p: string, c: string, entidad: string | null): DetalleEvaluacion | null | 'sin' | 'error' {
  const [d, setD] = useState<{ e: string; v: DetalleEvaluacion | 'sin' | 'error' } | null>(null)
  useEffect(() => {
    if (!entidad) return
    let vivo = true
    api.detalleEvaluacion(p, c, entidad).then((v) => vivo && setD({ e: entidad, v })).catch((e: unknown) => vivo && setD({ e: entidad, v: e instanceof ErrorApi && e.estado === 404 ? 'sin' : 'error' }))
    return () => { vivo = false }
  }, [p, c, entidad])
  return d && d.e === entidad ? d.v : null
}
