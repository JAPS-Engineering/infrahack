/* Qué documento y página muestra el lector: la cita del problema abierto, o un documento elegido en el grafo. */
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Hallazgo } from '../../api/tipos'
import type { Lectura } from '../detalle/Lector'

function desdeCita(h: Hallazgo, i: number | null): Lectura | null {
  const cita = (i != null ? h.citas[i] : null) ?? h.citas.find((c) => c.verificada && c.doc) ?? h.citas.find((c) => c.doc)
  if (!cita?.doc) return null
  return { doc: cita.doc, pagina: cita.pagina ?? 1, cita: cita.verificada ? cita.texto : null, paginaCita: cita.verificada ? cita.pagina : null }
}

export interface UsoLectura {
  actual: Lectura | null
  abrirCita: (h: Hallazgo, i: number | null) => void
  abrirDoc: (doc: string) => void
  irPagina: (n: number) => void
  cerrar: () => void
}

export function useLectura(activo: Hallazgo | null): UsoLectura {
  const [actual, setActual] = useState<Lectura | null>(null)
  const idActivo = activo?.id
  // al abrir un problema (o llegar con ?h=), el lector muestra su primera cita verificada
  useEffect(() => { if (activo) setActual((x) => x ?? desdeCita(activo, null)) }, [idActivo]) // eslint-disable-line react-hooks/exhaustive-deps
  const abrirCita = useCallback((h: Hallazgo, i: number | null) => setActual(desdeCita(h, i)), [])
  const abrirDoc = useCallback((doc: string) => setActual({ doc, pagina: 1, cita: null, paginaCita: null }), [])
  const irPagina = useCallback((n: number) => setActual((x) => (x ? { ...x, pagina: n } : x)), [])
  const cerrar = useCallback(() => setActual(null), [])
  return useMemo(() => ({ actual, abrirCita, abrirDoc, irPagina, cerrar }), [actual, abrirCita, abrirDoc, irPagina, cerrar])
}
