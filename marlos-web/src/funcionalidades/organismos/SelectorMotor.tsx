import type { Motor } from '../../api/tipos'
import { clases } from '../../ui'
import { MOTORES } from './useMotores'
import estilos from './SelectorMotor.module.css'

interface Props { motor: Motor; alElegir: (m: Motor) => void; noDisponible: Record<string, string | null> }

/** Motores como radios con lo que hace cada uno; los que no están listos lo dicen. */
export function SelectorMotor({ motor, alElegir, noDisponible }: Props) {
  return (
    <fieldset className={estilos.motores}>
      <legend className={estilos.rotulo}>Motor</legend>
      {MOTORES.map((m) => {
        const no = noDisponible[m.id]
        return (
          <label key={m.id} className={clases(estilos.motor, motor === m.id && estilos.elegido, no && estilos.no)}>
            <input type="radio" name="motor" value={m.id} checked={motor === m.id} onChange={() => alElegir(m.id)}
              aria-describedby={`motor-${m.id}`} />
            <span>
              <b>{m.nombre}</b>
              <span id={`motor-${m.id}`}>{m.hace}{no && <em> {no}</em>}</span>
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
