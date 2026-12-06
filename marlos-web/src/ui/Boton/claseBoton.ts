import { clases } from '../clases'
import estilos from './Boton.module.css'

export type VarianteBoton = 'primario' | 'secundario' | 'fantasma' | 'peligro' | 'enlace'
export type TamanoBoton = 'compacto' | 'normal' | 'grande'

const VARIANTES: Record<VarianteBoton, string> = {
  primario: estilos.primario!, secundario: estilos.secundario!, fantasma: estilos.fantasma!, peligro: estilos.peligro!,
  enlace: estilos.enlace!,
}
const TAMANOS: Record<TamanoBoton, string> = { compacto: estilos.compacto!, normal: '', grande: estilos.grande! }

export interface OpcionesBoton { variante?: VarianteBoton; tamano?: TamanoBoton; ancho?: boolean; className?: string }

export function claseBoton({ variante = 'secundario', tamano = 'normal', ancho, className }: OpcionesBoton = {}) {
  return clases(estilos.boton, VARIANTES[variante], TAMANOS[tamano], ancho && estilos.ancho, className)
}
