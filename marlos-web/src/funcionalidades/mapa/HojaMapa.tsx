import { Gravedad, PuntoOrganismo } from '../../ui'
import { HojaInferior } from '../proyecto/HojaInferior'
import { EstadoHallazgo } from './EstadoHallazgo'
import type { HallazgoMapa } from './hallazgos'
import { MedidaHallazgo } from './MedidaHallazgo'
import estilos from './HojaMapa.module.css'

/** Hoja inferior en 390 con el hallazgo elegido; tocarla abre Problemas con los hallazgos del mapa. */
export function HojaMapa({ h, alAbrir }: { h: HallazgoMapa; alAbrir: () => void }) {
  const linea = h.texto.split(/(?<=\.)\s/)[0]
  return (
    <HojaInferior>
      <button type="button" className={estilos.boton} onClick={alAbrir} aria-label={`Hallazgo elegido: ${h.servicio}, ${h.regla}. ${linea} Ver los hallazgos del mapa`}>
        <span className={estilos.meta}><Gravedad valor={h.severidad} /><PuntoOrganismo entidad={h.servicio} /><span className={estilos.regla}>{h.regla}</span>
          <EstadoHallazgo abierto={h.abierto} nota={h.abierto ? null : 'Resuelto'} /></span>
        <span className={estilos.obs}>{linea}</span>
      </button>
      {h.medida && <MedidaHallazgo m={h.medida} />}
    </HojaInferior>
  )
}
