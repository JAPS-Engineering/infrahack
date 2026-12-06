/* Carga y cachea los datos de Argos de un proyecto: geometría (1,2 MB), sesión e iteración. La caché es del módulo:
   pasar de Mapa a Iteración y volver no vuelve a pedir nada. */
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import type { GeometriaArgos, IteracionArgos, SesionArgos } from '../../api/tiposArgos'

type Archivo = 'geometria' | 'sesion' | 'iteracion'
const cache = new Map<string, Promise<unknown>>()

function pedir<T>(p: string, archivo: Archivo): Promise<T> {
  const clave = `${p}/${archivo}`
  let x = cache.get(clave) as Promise<T> | undefined
  if (!x) {
    x = api.argos<T>(p, archivo)
    x.catch(() => cache.delete(clave))
    cache.set(clave, x)
  }
  return x
}

interface Carga<T> { dato: T | null; error: string | null }

function useArchivo<T>(p: string, archivo: Archivo, activo: boolean, vuelta: number): Carga<T> {
  const [c, setC] = useState<Carga<T>>({ dato: null, error: null })
  useEffect(() => {
    if (!activo) return
    let vivo = true
    setC((x) => (x.error ? { dato: null, error: null } : x))
    pedir<T>(p, archivo).then((dato) => vivo && setC({ dato, error: null }), (e: Error) => vivo && setC({ dato: null, error: e.message }))
    return () => { vivo = false }
  }, [p, archivo, activo, vuelta])
  return c
}

export interface DatosArgos {
  geometria: GeometriaArgos | null
  sesion: SesionArgos | null
  iteracion: IteracionArgos | null
  errorGeometria: string | null
  error: string | null
  reintentar: () => void
}

export function useArgos(p: string, activo: boolean, conIteracion = false): DatosArgos {
  const [vuelta, setVuelta] = useState(0)
  const g = useArchivo<GeometriaArgos>(p, 'geometria', activo, vuelta)
  const s = useArchivo<SesionArgos>(p, 'sesion', activo, vuelta)
  const it = useArchivo<IteracionArgos>(p, 'iteracion', activo && conIteracion, vuelta)
  const reintentar = useCallback(() => setVuelta((v) => v + 1), [])
  return { geometria: g.dato, sesion: s.dato, iteracion: it.dato, errorGeometria: g.error, error: s.error ?? it.error, reintentar }
}
