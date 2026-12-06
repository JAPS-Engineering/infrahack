import { clases } from '../../ui'
import type { EstadoMapa } from './hallazgos'
import estilos from './FichaHallazgoMapa.module.css'

/** Estado escrito: aro vacío y "Abierto"; visto y "Resuelto en la Adenda 1" en verde; o guion y "Aparece en la Adenda 1"
    cuando el hallazgo todavía no existe en esa versión. */
export function EstadoHallazgo({ estado, nota }: { estado: EstadoMapa; nota: string | null }) {
  if (estado === 'abierto') return <span className={estilos.estado}><i aria-hidden="true" />Abierto</span>
  if (estado === 'pendiente') return <span className={clases(estilos.estado, estilos.pendiente)}><b aria-hidden="true" />{nota}</span>
  return (
    <span className={clases(estilos.estado, estilos.resuelto)}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.6 2.5L10 3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>{nota}
    </span>
  )
}
