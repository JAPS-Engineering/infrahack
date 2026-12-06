import { memo } from 'react'
import type { ObservacionIcsara as Obs } from '../../api/tipos'
import { nombreComponente } from '../../dominio/capitulos'
import { fichaOrganismo } from '../../dominio/organismos'
import { PuntoOrganismo, clases } from '../../ui'
import { useDocs } from '../proyecto/contextoDocs'
import estilos from './ObservacionIcsara.module.css'

/** Observación numerada del borrador: texto, organismos que la formulan, componente y página citada. */
export const ObservacionIcsara = memo(function ObservacionIcsara({ o, nueva }: { o: Obs; nueva: boolean }) {
  const { nombre } = useDocs()
  const cita = o.citas.find((c) => c.verificada && c.doc)
  return (
    <li className={clases(estilos.obs, nueva && estilos.nueva)}>
      <span className={estilos.numero}>{o.numero}</span>
      <div>
        {nueva && <p className={estilos.marca}>Recién incorporada</p>}
        <p className={estilos.texto}>{o.observacion}</p>
        <p className={estilos.meta}>
          {o.organismos.map((e) => <PuntoOrganismo key={e} entidad={e} texto={fichaOrganismo(e).nombre} />)}
          {o.componente && <span>{nombreComponente(o.componente)}</span>}
          {o.pas && <span>PAS {o.pas}</span>}
          {cita && <span>{nombre(cita.doc)}, pág. {cita.pagina}</span>}
          <span>Gravedad {o.gravedad}</span>
        </p>
      </div>
    </li>
  )
})
