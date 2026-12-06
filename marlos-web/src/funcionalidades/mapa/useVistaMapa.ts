/* Estado de la pestaña Mapa, compartido por las tres columnas: versión, capas encendidas, hallazgo elegido y encuadre.
   Al entrar se ve la Adenda 1 con su hallazgo principal elegido (lámina 08). */
import { useCallback, useMemo, useState } from 'react'
import type { VersionMapa } from '../../dominio/iteracion'
import { TODAS_LAS_CAPAS, type CapaId } from './contenido'
import { cajaDeObjetos, cajaDeVersion, derivar, type Caja, type Derivada } from './geometria'
import { hallazgosMapa, principal, type HallazgoMapa } from './hallazgos'
import type { DatosArgos } from './useArgos'

export interface VistaMapaEstado {
  version: VersionMapa
  capas: Set<CapaId>
  D: Derivada | null
  lista: HallazgoMapa[]
  todos: Record<VersionMapa, HallazgoMapa[]>
  activo: HallazgoMapa | null
  caja: Caja | null
  conPropuesta: boolean
  elegirVersion: (v: VersionMapa) => void
  alternarCapa: (c: CapaId) => void
  elegir: (h: HallazgoMapa) => void
  verEnPropuesta: (id: string) => void
  soltar: () => void
}

const VACIO: Record<VersionMapa, HallazgoMapa[]> = { 0: [], 1: [], 2: [] }

export function useVistaMapa(datos: DatosArgos): VistaMapaEstado {
  const { geometria: G, sesion: S } = datos
  const [version, setVersion] = useState<VersionMapa>(1)
  const [capas, setCapas] = useState<Set<CapaId>>(() => new Set(TODAS_LAS_CAPAS))
  // undefined: todavía el hallazgo principal de la versión de entrada; null: ninguno elegido
  const [elegido, setElegido] = useState<string | null | undefined>(undefined)
  const D = useMemo(() => (G ? derivar(G) : null), [G])
  const todos = useMemo(() => (S ? hallazgosMapa(S, G) : VACIO), [S, G])
  const lista = todos[version]
  const id = elegido === undefined ? principal(lista)?.id ?? null : elegido
  const activo = lista.find((h) => h.id === id) ?? null

  const caja = useMemo(() => {
    if (!G || !D) return null
    return (activo?.enMapa && cajaDeObjetos(activo.objetos, G, D)) || cajaDeVersion(D, version)
  }, [G, D, activo, version])

  const elegirVersion = useCallback((v: VersionMapa) => { setVersion(v); setElegido(null) }, [])
  const alternarCapa = useCallback((c: CapaId) => setCapas((x) => { const n = new Set(x); if (n.has(c)) n.delete(c); else n.add(c); return n }), [])
  const elegir = useCallback((h: HallazgoMapa) => { setVersion(h.version); setElegido(h.id) }, [])
  const verEnPropuesta = useCallback((hid: string) => { setVersion(2); setElegido(hid) }, [])
  const soltar = useCallback(() => setElegido(null), [])

  return { version, capas, D, lista, todos, activo, caja, conPropuesta: todos[2].length > 0, elegirVersion, alternarCapa, elegir, verEnPropuesta, soltar }
}
