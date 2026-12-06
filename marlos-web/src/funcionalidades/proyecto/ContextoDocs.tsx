import { useMemo, type ReactNode } from 'react'
import type { NodoApi } from '../../api/tipos'
import { nombreCorto } from '../../dominio/documentos'

import { Contexto, type Docs } from './contextoDocs'

/** Documentos del proyecto para escribir sus nombres cortos en fichas, citas y el lector. */
export function ProveedorDocs({ nodos, children }: { nodos: NodoApi[]; children: ReactNode }) {
  const valor = useMemo<Docs>(() => {
    const mapa = new Map(nodos.map((n) => [n.id, n]))
    const nombres = new Map(nodos.map((n) => [n.id, nombreCorto(n)]))
    return { nodo: (id) => (id ? mapa.get(id) : undefined), nombre: (id) => (id ? nombres.get(id) ?? id : 'documento sin nombre') }
  }, [nodos])
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}
