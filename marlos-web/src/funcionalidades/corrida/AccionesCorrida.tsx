import { useRef, useState } from 'react'
import { api, urlIcsara } from '../../api/cliente'
import type { EstadoCorrida } from '../../api/tipos'
import { esFinal } from '../../dominio/revision'
import { Boton, Dialogo, claseBoton } from '../../ui'
import type { ModoCorrida } from './useCorrida'

interface Props { p: string; c: string; estado: EstadoCorrida | null; modo: ModoCorrida; alReproducir: () => void }

/** Acciones de la barra: cancelar en vivo (con diálogo), reproducir y descargar al terminar. */
export function AccionesCorrida({ p, c, estado, modo, alReproducir }: Props) {
  const [abierto, setAbierto] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const boton = useRef<HTMLButtonElement>(null)
  if (esFinal(estado)) {
    return (
      <>
        {modo !== 'reproduccion' && <Boton onClick={alReproducir}>Reproducir a 10x</Boton>}
        <a className={claseBoton()} href={urlIcsara(p, c, 'md')} download>Descargar ICSARA</a>
      </>
    )
  }
  if (import.meta.env.VITE_ARGOS_DEMO || modo !== 'vivo' || !estado) return null
  const cancelar = async () => {
    try { await api.cancelar(p, c); setAbierto(false) } catch (e) { setError((e as Error).message) }
  }
  return (
    <>
      <Boton ref={boton} variante="peligro" aria-haspopup="dialog" onClick={() => setAbierto(true)}>Cancelar revisión</Boton>
      <Dialogo abierto={abierto} titulo="¿Cancelar la revisión?" alCerrar={() => { setAbierto(false); boton.current?.focus() }}
        acciones={<><Boton onClick={() => setAbierto(false)}>Seguir revisando</Boton><Boton variante="peligro" onClick={() => void cancelar()}>Cancelar revisión</Boton></>}>
        <p>Lo encontrado hasta ahora se conserva y el ICSARA parcial queda para descargar.</p>
        {error && <p role="alert">{error}</p>}
      </Dialogo>
    </>
  )
}
