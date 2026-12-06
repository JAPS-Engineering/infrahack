import type { Ruta } from './ruta'

export type Navegar = (r: Ruta, opciones?: { reemplazar?: boolean }) => void
