/* Archivos elegidos y su subida multipart con progreso por archivo. */
import { useCallback, useRef, useState } from 'react'
import { subirArchivos } from '../../api/subida'

export type EstadoArchivo = 'en-cola' | 'subiendo' | 'subido' | 'cortada' | 'rechazado'
export interface ArchivoSubida { archivo: File; estado: EstadoArchivo; avance: number }

const ACEPTADOS = /\.(pdf|zip)$/i

export function useSubida(alListo: (proyecto: string) => void) {
  const [archivos, setArchivos] = useState<ArchivoSubida[]>([])
  const [error, setError] = useState<string | null>(null)
  const [subiendo, setSubiendo] = useState(false)
  const corte = useRef<AbortController | null>(null)

  const agregar = useCallback((lista: FileList | File[]) => {
    const nuevos = [...lista].map((archivo) => ({ archivo, estado: ACEPTADOS.test(archivo.name) ? 'en-cola' : 'rechazado', avance: 0 }) as ArchivoSubida)
    setArchivos((a) => [...a, ...nuevos.filter((n) => !a.some((x) => x.archivo.name === n.archivo.name))])
    setError(null)
  }, [])

  const quitar = useCallback((nombre: string) => setArchivos((a) => a.filter((x) => x.archivo.name !== nombre)), [])

  const subir = useCallback(async (nombre: string) => {
    const validos = archivos.filter((a) => a.estado !== 'rechazado').map((a) => a.archivo)
    if (!validos.length) return
    setSubiendo(true); setError(null)
    corte.current = new AbortController()
    try {
      const r = await subirArchivos(nombre, validos, (prog) => setArchivos((a) => a.map((x) => {
        const p = prog.find((q) => q.nombre === x.archivo.name)
        if (!p) return x
        const avance = p.bytes ? p.enviados / p.bytes : 1
        const estado: EstadoArchivo = avance >= 1 ? 'subido' : avance > 0 ? 'subiendo' : 'en-cola'
        return { ...x, avance, estado }
      })), corte.current.signal)
      alListo(r.proyecto)
    } catch (e) {
      setError((e as Error).message)
      setArchivos((a) => a.map((x) => (x.estado === 'subiendo' || x.estado === 'en-cola' ? { ...x, estado: 'cortada' as const } : x)))
    } finally {
      setSubiendo(false)
    }
  }, [archivos, alListo])

  return { archivos, error, subiendo, agregar, quitar, subir, cancelar: () => corte.current?.abort() }
}
