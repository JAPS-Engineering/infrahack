import { memo } from 'react'
import { Boton, Gravedad, PuntoOrganismo, Sello, clases } from '../../ui'
import citas from '../revision/Cita.module.css'
import { EstadoHallazgo } from './EstadoHallazgo'
import type { HallazgoMapa } from './hallazgos'
import { MedidaHallazgo } from './MedidaHallazgo'
import estilos from './FichaHallazgoMapa.module.css'

interface Props { h: HallazgoMapa; activa: boolean; midiendo: boolean; alElegir: (h: HallazgoMapa) => void; alVerPropuesta: (id: string) => void }

/** Ficha de oficio (DESIGN.md 5.1) más estado, medida y propuesta (12.3). Toda la cabeza de la ficha es un botón. */
export const FichaHallazgoMapa = memo(function FichaHallazgoMapa({ h, activa, midiendo, alElegir, alVerPropuesta }: Props) {
  return (
    <li className={clases(estilos.ficha, activa && estilos.activa, !h.abierto && estilos.cerrada, h.estado === 'pendiente' && estilos.porVenir)} data-hallazgo={h.id}>
      <button type="button" className={estilos.abrir} onClick={() => alElegir(h)} aria-current={activa ? 'true' : undefined}
        aria-label={`${h.servicio}, ${h.regla}, gravedad ${h.severidad}, ${h.abierto ? 'abierto' : h.nota ?? 'resuelto'}. ${h.texto}${h.medida ? ` Medida: ${h.medida.cifra} ${h.medida.referencia}.` : ''}`}>
        <span className={estilos.meta} aria-hidden="true">
          <Gravedad valor={h.severidad} /><PuntoOrganismo entidad={h.servicio} /><span className={estilos.regla}>{h.regla}</span>
          <EstadoHallazgo estado={h.estado} nota={h.nota} />
        </span>
        <span className={estilos.obs} aria-hidden="true">{h.texto}</span>
      </button>
      {h.ilustrativo && <p className={estilos.etiqueta}>Ilustrativo: proyecto DGA reconstruido a mano</p>}
      {!h.enMapa && h.estado !== 'pendiente' && <p className={estilos.etiqueta}>Sin objeto en el mapa: falta el dato</p>}
      {h.medida && <MedidaHallazgo m={h.medida} midiendo={midiendo} />}
      {activa && h.cita && (
        <div className={citas.cita}>
          <q className={citas.texto}>{h.cita.texto}</q>
          <div className={citas.donde}><span>{h.cita.donde}</span><Sello verificada /></div>
        </div>
      )}
      {h.propuesta && (
        <div className={estilos.propuesta}>
          <span className={estilos.rotulo}>{activa ? 'Propuesta de reparación' : 'Propuesta'}</span>
          {h.propuesta.texto}
          {activa && h.propuesta.verEnPropuesta && (
            <div className={estilos.acciones}><Boton tamano="compacto" onClick={() => alVerPropuesta(h.propuesta!.verEnPropuesta!)}>Ver en Propuesta</Boton></div>
          )}
        </div>
      )}
    </li>
  )
})
