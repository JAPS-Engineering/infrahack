import type { CSSProperties } from 'react'
import { colorOrganismo, nombreEntidad } from '../../dominio/organismos'
import estilos from './PuntoOrganismo.module.css'

/** Punto de color más la sigla escrita. */
export function PuntoOrganismo({ entidad, texto }: { entidad: string; texto?: string }) {
  return (
    <span className={estilos.sig} style={{ '--color-org': colorOrganismo(entidad) } as CSSProperties}>
      <i aria-hidden="true" />{texto ?? nombreEntidad(entidad)}
    </span>
  )
}
