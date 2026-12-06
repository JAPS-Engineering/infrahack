import { memo, useId, useState, type CSSProperties } from 'react'
import type { Organismo } from '../../api/tipos'
import { fichaOrganismo, nombreEntidad } from '../../dominio/organismos'
import { FichaCircular, clases } from '../../ui'
import { decimal } from '../proyecto/caratula'
import { MINIMO, pulirMotivo } from './motivos'
import estilos from './FilaOrganismo.module.css'

interface Props { o: Organismo; marcado: boolean; alCambiar: (entidad: string, si: boolean) => void; abiertos?: boolean }

/** Casilla, ficha, motivos y puntaje con barra y la marca bermellón del mínimo 0,30. */
export const FilaOrganismo = memo(function FilaOrganismo({ o, marcado, alCambiar, abiertos }: Props) {
  const [ver, setVer] = useState(!!abiertos)
  const id = useId()
  const motivos = o.motivos.map(pulirMotivo)
  const visibles = ver ? motivos : motivos.slice(0, 1)
  const nombre = nombreEntidad(o.entidad)
  return (
    <li className={clases(estilos.fila, !marcado && estilos.desmarcado)}>
      <input id={id} type="checkbox" className={estilos.casilla} checked={marcado} onChange={(e) => alCambiar(o.entidad, e.target.checked)}
        aria-describedby={`${id}-p`} />
      <FichaCircular entidad={o.entidad} tamano="grande" />
      <div className={estilos.que}>
        <label htmlFor={id}><b>{nombre}</b> <span>{fichaOrganismo(o.entidad).nombre}</span></label>
        <ul className={estilos.motivos}>{visibles.map((m) => <li key={m}>{m}</li>)}</ul>
        {motivos.length > 1 && (
          <button type="button" className={estilos.mas} aria-expanded={ver} onClick={() => setVer(!ver)}>
            {ver ? 'Ver menos' : `Ver ${motivos.length - 1} ${motivos.length - 1 === 1 ? 'motivo' : 'motivos'} más`}
          </button>
        )}
      </div>
      <div className={estilos.puntaje} id={`${id}-p`}>
        <span className={estilos.cifra}><span className="sr">Puntaje </span>{decimal(o.puntaje)}</span>
        <span className={estilos.barra} style={{ '--p': Math.min(o.puntaje, 1), '--min': MINIMO } as CSSProperties} aria-hidden="true"><b /><i /></span>
      </div>
    </li>
  )
})
