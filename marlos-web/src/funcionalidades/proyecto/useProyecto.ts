/* Proyecto y grafo desde la API; `recargar` vuelve a pedir el proyecto (organismos, corridas). */
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import type { GrafoApi, Proyecto } from '../../api/tipos'

export interface DatosProyecto { proyecto: Proyecto | null; grafo: GrafoApi | null; error: string | null; recargar: () => void }

export function useProyecto(p: string, conGrafo = true): DatosProyecto {
  const [proyecto, setProyecto] = useState<Proyecto | null>(null)
  const [grafo, setGrafo] = useState<GrafoApi | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [vuelta, setVuelta] = useState(0)

  useEffect(() => {
    let vivo = true
    api.proyecto(p).then((x) => { if (vivo) { setProyecto(x); setError(null) } }).catch((e: Error) => vivo && setError(e.message))
    return () => { vivo = false }
  }, [p, vuelta])

  const lista = proyecto?.estado === 'lista'
  useEffect(() => {
    if (!conGrafo || !lista) return
    let vivo = true
    api.grafo(p).then((g) => vivo && setGrafo(g)).catch((e: Error) => vivo && setError(e.message))
    return () => { vivo = false }
  }, [p, conGrafo, lista])

  const recargar = useCallback(() => setVuelta((v) => v + 1), [])
  return { proyecto, grafo, error, recargar }
}
