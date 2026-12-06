import type { Hallazgo } from '../../api/tipos'
import { numeroHallazgo } from '../../dominio/revision'
import { Gravedad, PuntoOrganismo } from '../../ui'
import { HojaInferior } from '../proyecto/HojaInferior'
import estilos from './UltimoProblema.module.css'

/** Hoja inferior en 390 con el último problema; al tocarla sube a la pestaña Problemas. */
export function UltimoProblema({ h, total, alAbrir }: { h: Hallazgo; total: number; alAbrir: () => void }) {
  return (
    <HojaInferior>
      <button type="button" className={estilos.boton} onClick={alAbrir} aria-label={`Último problema, N.º ${numeroHallazgo(h)} de ${total}. Ver problemas`}>
        <span className={estilos.meta}><Gravedad valor={h.gravedad} /><PuntoOrganismo entidad={h.entidad} /><span className={estilos.n}>N.º {numeroHallazgo(h)} de {total}</span></span>
        <span className={estilos.obs}>{h.observacion}</span>
      </button>
    </HojaInferior>
  )
}
