import { useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import type { Navegar } from '../../rutas/tipos'
import { PantallaEspera } from './PantallaEspera'

/** #/p/<proyecto>: lleva al paso en que está (entrelazado, organismos o la última corrida). */
export function ResolverProyecto({ p, navegar }: { p: string; navegar: Navegar }) {
  const [error, setError] = useState<string | null>(null)
  useEffect(() => {
    api.proyecto(p).then((x) => {
      const ultima = x.corridas[0]
      if (x.estado !== 'lista') navegar({ pantalla: 'entrelazado', p }, { reemplazar: true })
      else if (ultima) navegar({ pantalla: 'corrida', p, c: ultima.id, vista: 'grafo', h: null, ritmo: null }, { reemplazar: true })
      else navegar({ pantalla: 'organismos', p }, { reemplazar: true })
    }).catch((e: Error) => setError(e.message))
  }, [p, navegar])
  return <PantallaEspera error={error} />
}
