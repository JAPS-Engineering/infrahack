import { clases } from '../ui'
import estilos from './RielDePasos.module.css'

const PASOS = ['Material', 'Entrelazado', 'Organismos', 'Revisión', 'ICSARA']

/** Pasos numerados sobre el trazo; el actual con aria-current="step". */
export function RielDePasos({ paso }: { paso: number }) {
  return (
    <nav className={estilos.riel} aria-label="Pasos">
      <ol>
        {PASOS.map((nombre, i) => {
          const n = i + 1
          const estado = n < paso ? estilos.hecho : n === paso ? estilos.actual : undefined
          return (
            <li key={nombre} className={clases(estado)} aria-current={n === paso ? 'step' : undefined}>
              <span className={estilos.n} aria-hidden="true">{n}</span>
              {nombre}
              {n < paso && <span className="sr"> (hecho)</span>}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
