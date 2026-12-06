import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import type { Navegar } from '../../rutas/tipos'
import { PantallaEspera } from './PantallaEspera'

/** #/p/<proyecto>: lleva al paso en que está (entrelazado, organismos o la última corrida). */
export function ResolverProyecto({ p, navegar, soloLectura = false }: { p: string; navegar: Navegar; soloLectura?: boolean }) {
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    let activo = true
    api.proyecto(p).then((x) => {
      if (!activo) return
      const ultima = soloLectura ? x.corridas.find((c) => c.estado === 'terminada') : x.corridas[0]
      if (soloLectura && (x.estado !== 'lista' || !ultima)) {
        setError('Este expediente todavía no tiene una revisión terminada para mostrar.')
        return
      }
      if (x.estado !== 'lista') navegar({ pantalla: 'entrelazado', p }, { reemplazar: true })
      else if (ultima) navegar({ pantalla: 'corrida', p, c: ultima.id, vista: 'grafo', h: null, ritmo: null }, { reemplazar: true })
      else navegar({ pantalla: 'organismos', p }, { reemplazar: true })
    }).catch((e: Error) => activo && setError(e.message))
    return () => { activo = false }
  }, [p, navegar, soloLectura])
  return <PantallaEspera error={error} />
}
