/* ICSARA consolidado (GET .../icsara). Se vuelve a pedir con cada icsara_actualizado; índice y hoja comparten la petición. */
import { useEffect, useRef, useState } from 'react'
import { api } from '../../api/cliente'
import type { ObservacionIcsara } from '../../api/tipos'

const cache = new Map<string, Promise<ObservacionIcsara[]>>()

function pedir(p: string, c: string, version: number): Promise<ObservacionIcsara[]> {
  const clave = `${p}/${c}/${version}`
  if (!cache.has(clave)) cache.set(clave, api.icsara(p, c))
  return cache.get(clave)!
}

export function useIcsara(p: string, c: string, version: number): { obs: ObservacionIcsara[] | null; nuevas: Set<string> } {
  const [obs, setObs] = useState<ObservacionIcsara[] | null>(null)
  const [nuevas, setNuevas] = useState<Set<string>>(new Set())
  const vistas = useRef<Set<string> | null>(null)
  useEffect(() => {
    let vivo = true
    pedir(p, c, version).then((x) => {
      if (!vivo) return
      const ids = new Set(x.map((o) => o.id))
      setNuevas(vistas.current ? new Set([...ids].filter((i) => !vistas.current!.has(i))) : new Set())
      vistas.current = ids
      setObs(x)
    }).catch(() => vivo && setObs([]))
    return () => { vivo = false }
  }, [p, c, version])
  return { obs, nuevas }
}
