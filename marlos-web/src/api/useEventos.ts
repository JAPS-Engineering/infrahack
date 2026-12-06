/* SSE con EventSource: junta los eventos y los entrega en lote una vez por cuadro (requestAnimationFrame).
   El navegador reconecta solo y manda Last-Event-ID; el reductor descarta lo repetido. */
import { useEffect, useRef, useState } from 'react'

export type Conexion = 'conectando' | 'abierta' | 'perdida' | 'cerrada'

interface Opciones<T> {
  url: string | null
  tipos: readonly string[]
  alLote: (lote: T[]) => void
  esFinal: (e: T) => boolean
}

export function useEventos<T extends { id: number }>({ url, tipos, alLote, esFinal }: Opciones<T>): Conexion {
  const [conexion, setConexion] = useState<Conexion>('conectando')
  const alLoteRef = useRef(alLote)
  const esFinalRef = useRef(esFinal)
  alLoteRef.current = alLote
  esFinalRef.current = esFinal
  const tiposClave = tipos.join(',')

  useEffect(() => {
    if (!url) return
    setConexion('conectando')
    const fuente = new EventSource(url)
    let buffer: T[] = []
    let cuadro = 0
    let respaldo = 0
    const vaciar = () => {
      cuadro = 0
      window.clearTimeout(respaldo)
      if (!buffer.length) return
      const lote = buffer
      buffer = []
      alLoteRef.current(lote)
    }
    const recibir = (m: MessageEvent<string>) => {
      const e = JSON.parse(m.data) as T
      buffer.push(e)
      if (!cuadro) {
        cuadro = window.requestAnimationFrame(vaciar)
        respaldo = window.setTimeout(vaciar, 400) // pestaña oculta: rAF no corre
      }
      if (esFinalRef.current(e)) {
        fuente.close()
        setConexion('cerrada')
      }
    }
    for (const t of tiposClave.split(',')) fuente.addEventListener(t, recibir as EventListener)
    fuente.onopen = () => setConexion('abierta')
    fuente.onerror = () => setConexion(fuente.readyState === EventSource.CLOSED ? 'cerrada' : 'perdida')
    return () => {
      fuente.close()
      window.cancelAnimationFrame(cuadro)
      window.clearTimeout(respaldo)
      if (buffer.length) alLoteRef.current(buffer)
      buffer = []
    }
  }, [url, tiposClave])

  return conexion
}
