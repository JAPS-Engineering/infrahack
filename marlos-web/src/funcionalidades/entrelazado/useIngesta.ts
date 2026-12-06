/* Ingesta en vivo por SSE (o reproducida si ya terminó), reducida a estado. */
import { useCallback, useState } from 'react'
import { rutaProyecto } from '../../api/cliente'
import { TIPOS_INGESTA, type EventoIngesta } from '../../api/tipos'
import { useEventos, type Conexion } from '../../api/useEventos'
import { ingestaInicial, reducirIngesta, type EstadoIngesta } from '../../dominio/ingesta'

const esFinal = (e: EventoIngesta) => (e.tipo === 'ingesta_estado' && e.datos.fase === 'lista') || e.tipo === 'error'

export function useIngesta(p: string): { estado: EstadoIngesta; conexion: Conexion } {
  const [estado, setEstado] = useState(ingestaInicial)
  const alLote = useCallback((lote: EventoIngesta[]) => setEstado((s) => reducirIngesta(s, lote)), [])
  const conexion = useEventos<EventoIngesta>({ url: `${rutaProyecto(p)}/eventos`, tipos: TIPOS_INGESTA, alLote, esFinal })
  return { estado, conexion }
}
