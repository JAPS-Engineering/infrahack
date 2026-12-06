import { clases } from '../../ui'
import estilos from './FichaHallazgoMapa.module.css'

/** Estado escrito: aro vacío y "Abierto", o visto y "Resuelto en la Adenda 1" en verde. */
export function EstadoHallazgo({ abierto, nota }: { abierto: boolean; nota: string | null }) {
  return abierto ? <span className={estilos.estado}><i aria-hidden="true" />Abierto</span> : (
    <span className={clases(estilos.estado, estilos.resuelto)}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.6 2.5L10 3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>{nota}
    </span>
  )
}
