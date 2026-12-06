import type { CSSProperties } from 'react'
import { colorOrganismo, fichaOrganismo } from '../../dominio/organismos'
import { clases } from '../clases'
import estilos from './FichaCircular.module.css'

interface Props { entidad: string; letra?: string | null; tamano?: 'normal' | 'grande'; apagada?: boolean }

/** Círculo del color del organismo con su sigla escrita (lista de agentes y organismos). */
export function FichaCircular({ entidad, letra, tamano = 'normal', apagada }: Props) {
  const { sigla } = fichaOrganismo(entidad)
  return (
    <span className={clases(estilos.ficha, estilos[tamano], apagada && estilos.apagada, sigla.length > 4 && estilos.larga)}
      style={{ '--color-org': colorOrganismo(entidad) } as CSSProperties} aria-hidden="true">
      <span>{sigla}</span>
      {letra && <small>{letra}</small>}
    </span>
  )
}
