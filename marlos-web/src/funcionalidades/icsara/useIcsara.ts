/* Se vuelve a pedir el borrador con cada evento icsara_actualizado. */
import { useEffect, useRef, useState } from 'react'
import { api, ErrorApi } from '../../api/cliente'
import type { ObservacionIcsara } from '../../api/tipos'

type Borrador = { estado: 'listo'; obs: ObservacionIcsara[]; nuevas: Set<string> }
  | { estado: 'cargando' | 'ausente' | 'error' }

export function useIcsara(p: string, c: string, version: number) {
  const [borrador, setBorrador] = useState<Borrador>({ estado: 'cargando' })
  const [intento, setIntento] = useState(0)
  const vistas = useRef<Set<string> | null>(null)
  useEffect(() => {
    let vivo = true
    api.icsara(p, c).then((obs) => {
      if (!vivo) return
      const ids = new Set(obs.map((o) => o.id))
      const anteriores = vistas.current
      const nuevas = new Set(anteriores ? [...ids].filter((id) => !anteriores.has(id)) : [])
      vistas.current = ids
      setBorrador({ estado: 'listo', obs, nuevas })
    }).catch((error: unknown) => {
      if (vivo) setBorrador({ estado: error instanceof ErrorApi && error.estado === 404 ? 'ausente' : 'error' })
    })
    return () => { vivo = false }
  }, [p, c, version, intento])
  const reintentar = () => {
    setBorrador({ estado: 'cargando' })
    setIntento((n) => n + 1)
  }
  return { borrador, reintentar }
}
