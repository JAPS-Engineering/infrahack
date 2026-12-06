/* Celdas de la carátula del expediente: el mismo dato en todas las vistas. */
import type { Proyecto } from '../../api/tipos'
import type { CeldaCaratula } from '../../ui'

export const formato = new Intl.NumberFormat('es-CL')
export const decimal = (n: number, d = 2) => n.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d })

export function antetitulo(p: Proyecto): string {
  const tipo = p.tipo_presentacion || 'EIA'
  return p.seia_id ? `${tipo}, expediente ${p.seia_id}` : `${tipo}, subido como PDF`
}

export function subtitulo(p: Proyecto): string {
  return p.seia_id ? `Expediente ${p.seia_id}${p.ciego ? ', a ciegas' : ''}` : 'Material subido'
}

export function lugar(p: Proyecto): string {
  return [p.region?.replace(/^Región de /, ''), p.comuna].filter(Boolean).join(', ') || 'por confirmar'
}

export function sector(p: Proyecto): string {
  const s = p.sector ? p.sector.replace('Mineria', 'Minería') : ''
  return [s, p.tipologia].filter(Boolean).join(', ') || 'por confirmar'
}

export function celdasBase(p: Proyecto, relaciones?: { hechas: number; total: number }): CeldaCaratula[] {
  const r = p.resumen
  const celdas: CeldaCaratula[] = [
    { rotulo: 'Titular', valor: p.titular || 'por confirmar', ancho: true },
    { rotulo: 'Región', valor: lugar(p) },
    { rotulo: 'Sector', valor: sector(p) },
  ]
  if (!r) return celdas
  return [...celdas,
    { rotulo: 'Documentos', valor: formato.format(r.documentos), cifra: true },
    { rotulo: 'Páginas', valor: formato.format(r.paginas), cifra: true },
    { rotulo: 'Faltantes', valor: formato.format(r.faltantes), cifra: true, tono: 'faltante' },
    { rotulo: 'Relaciones', valor: relaciones && relaciones.hechas < relaciones.total
      ? `${relaciones.hechas} de ${relaciones.total}` : formato.format(r.enlaces), cifra: true },
  ]
}
