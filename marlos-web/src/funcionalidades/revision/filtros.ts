import type { Hallazgo } from '../../api/tipos'
import { conCitaSinVerificar } from '../../dominio/revision'

export interface Filtro { alta: boolean; organismo: string | null; sinVerificar: boolean }
export const SIN_FILTRO: Filtro = { alta: false, organismo: null, sinVerificar: false }
export const hayFiltro = (f: Filtro) => f.alta || f.organismo != null || f.sinVerificar

export function filtrar(hs: Hallazgo[], f: Filtro): Hallazgo[] {
  return hs.filter((h) => (!f.alta || h.gravedad === 'alta') && (!f.organismo || h.entidad === f.organismo) && (!f.sinVerificar || conCitaSinVerificar(h)))
}

export function textoVacio(f: Filtro): string {
  const partes = [f.alta && 'de alta gravedad', f.organismo && `de ${f.organismo}`, f.sinVerificar && 'con citas sin verificar'].filter(Boolean)
  return `Ningún problema ${partes.join(' ')} todavía.`
}
