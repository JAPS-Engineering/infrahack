import { useId } from 'react'
import type { VersionMapa } from '../../dominio/iteracion'
import { clases } from '../../ui'
import { VERSIONES } from './contenido'
import estilos from './SelectorVersion.module.css'

interface Props { version: VersionMapa; conPropuesta: boolean; alElegir: (v: VersionMapa) => void; medir?: (el: HTMLElement | null) => void }

/** Versión del proyecto como grupo de radios con forma de regla (no píldoras); flechas cambian de versión. */
export function SelectorVersion({ version, conPropuesta, alElegir, medir }: Props) {
  const nombre = useId()
  return (
    <fieldset ref={medir} className={estilos.version}>
      <legend className="sr">Versión del proyecto</legend>
      {VERSIONES.map((x) => {
        const deshabilitada = x.v === 2 && !conPropuesta
        return (
          <label key={x.v} className={clases(x.v === version && estilos.activa, deshabilitada && estilos.deshabilitada)}>
            <input type="radio" name={nombre} value={x.v} checked={x.v === version} disabled={deshabilitada} onChange={() => alElegir(x.v)} />
            {x.nombre}<small>{x.fecha}</small>
          </label>
        )
      })}
    </fieldset>
  )
}
