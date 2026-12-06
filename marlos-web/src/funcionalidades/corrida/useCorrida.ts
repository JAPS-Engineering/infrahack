/* Corrida: corrida.json y su SSE. En vivo si está corriendo; reproducción con ?ritmo; abierta de golpe si ya terminó. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { api, rutaCorrida } from '../../api/cliente'
import { TIPOS_CORRIDA, type Corrida, type EventoCorrida } from '../../api/tipos'
import { useEventos, type Conexion } from '../../api/useEventos'
import { esFinal, reducirRevision, revisionInicial, type EstadoRevision } from '../../dominio/revision'

export type ModoCorrida = 'vivo' | 'reproduccion' | 'estatico'

const terminaFlujo = (e: EventoCorrida) => e.tipo === 'corrida_estado' && esFinal(e.datos.estado)

export interface DatosCorrida {
  corrida: Corrida | null; estado: EstadoRevision; conexion: Conexion; modo: ModoCorrida; error: string | null
  recargarCorrida: () => void
}

export function useCorrida(p: string, c: string, ritmo: number | null, alLoteEscena: (lote: EventoCorrida[], animar: boolean) => void): DatosCorrida {
  const [corrida, setCorrida] = useState<Corrida | null>(null)
  const [estado, setEstado] = useState(revisionInicial)
  const [error, setError] = useState<string | null>(null)
  const [vuelta, setVuelta] = useState(0)
  const modoRef = useRef<ModoCorrida | null>(null)
  const escena = useRef(alLoteEscena)
  escena.current = alLoteEscena

  useEffect(() => {
    let vivo = true
    api.corrida(p, c).then((x) => {
      if (!vivo) return
      if (!modoRef.current) modoRef.current = ritmo != null ? 'reproduccion' : esFinal(x.estado) ? 'estatico' : 'vivo'
      setCorrida(x)
    }).catch((e: Error) => vivo && setError(e.message))
    return () => { vivo = false }
  }, [p, c, ritmo, vuelta])

  const modo = modoRef.current
  const url = !modo ? null : `${rutaCorrida(p, c)}/eventos${modo === 'reproduccion' ? `?ritmo=${ritmo}` : modo === 'estatico' ? '?ritmo=0' : ''}`
  const alLote = useCallback((lote: EventoCorrida[]) => {
    setEstado((s) => reducirRevision(s, lote))
    escena.current(lote, modoRef.current !== 'estatico')
  }, [])
  const conexion = useEventos<EventoCorrida>({ url, tipos: TIPOS_CORRIDA, alLote, esFinal: terminaFlujo })

  // al terminar en vivo, corrida.json ya trae hallazgos, ICSARA y uso finales
  const final = esFinal(estado.estado)
  useEffect(() => { if (final && modoRef.current === 'vivo') setVuelta((v) => v + 1) }, [final])

  return { corrida, estado, conexion, modo: modo ?? 'vivo', error, recargarCorrida: useCallback(() => setVuelta((v) => v + 1), []) }
}
