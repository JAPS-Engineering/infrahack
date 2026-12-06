import type { FilaFase } from '../../dominio/ingesta'
import { Pista, clases } from '../../ui'
import estilos from './Fases.module.css'

export function Fases({ filas }: { filas: FilaFase[] }) {
  return (
    <ol className={estilos.fases}>
      {filas.map((f) => (
        <li key={f.fase} className={clases(estilos[f.estado.replace('-', '')])}>
          <span className={estilos.marca} aria-hidden="true" />
          <span className={estilos.nombre}>{f.nombre}<span className="sr">: {f.estado === 'hecha' ? 'hecha' : f.estado === 'en-curso' ? 'en curso' : 'pendiente'}</span></span>
          <span className={estilos.cifra}>{f.cifra}</span>
          {f.estado === 'en-curso' && <span className={estilos.pista}><Pista avance={f.avance} etiqueta={f.nombre} /></span>}
        </li>
      ))}
    </ol>
  )
}
