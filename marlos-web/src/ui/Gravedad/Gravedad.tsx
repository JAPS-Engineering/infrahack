import type { Gravedad as TipoGravedad } from '../../api/tipos'
import { clases } from '../clases'
import estilos from './Gravedad.module.css'

const PALABRA: Record<TipoGravedad, string> = { alta: 'Alta', media: 'Media', baja: 'Baja' }

/** Tres barras crecientes más la palabra: el color nunca va solo. */
export function Gravedad({ valor, sinPalabra }: { valor: TipoGravedad; sinPalabra?: boolean }) {
  return (
    <span className={clases(estilos.grav, estilos[valor])}>
      <span className={estilos.barras} aria-hidden="true"><b /><b /><b /></span>
      {sinPalabra ? <span className="sr">Gravedad {valor}</span> : PALABRA[valor]}
    </span>
  )
}
