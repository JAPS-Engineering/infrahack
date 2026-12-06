import { createContext, useContext } from 'react'
import type { NodoApi } from '../../api/tipos'

export interface Docs { nodo: (id: string | null) => NodoApi | undefined; nombre: (id: string | null) => string }

export const Contexto = createContext<Docs>({ nodo: () => undefined, nombre: (id) => id ?? 'documento sin nombre' })

export const useDocs = () => useContext(Contexto)
