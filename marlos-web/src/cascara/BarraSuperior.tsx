import type { ReactNode } from 'react'
import { Marca, clases } from '../ui'
import { BotonTema } from '../ui/BotonTema/BotonTema'
import { RielDePasos } from './RielDePasos'
import estilos from './BarraSuperior.module.css'

interface Props {
  paso: number; nombre?: string; subtitulo?: string; estado?: ReactNode; acciones?: ReactNode; menuMovil?: ReactNode
  /** La Iteración cambia el riel de pasos por su título (DESIGN.md 12.4). */
  sinRiel?: boolean
}

export function BarraSuperior({ paso, nombre, subtitulo, estado, acciones, menuMovil, sinRiel }: Props) {
  return (
    <header className={estilos.barra}>
      <a className={estilos.saltar} href="#contenido" onClick={(e) => {
        e.preventDefault()
        document.getElementById('contenido')?.focus()
      }}>Saltar al contenido</a>
      <Marca ocultarPalabraEnMovil={!!nombre} />
      {nombre && (
        <div className={clases(estilos.proyecto, sinRiel && estilos.ancho)}>
          <b title={nombre}>{nombre}</b>
          {subtitulo && <span>{subtitulo}</span>}
        </div>
      )}
      {!sinRiel && <RielDePasos paso={paso} />}
      <BotonTema className={estilos.tema} />
      {(estado || acciones) && (
        <div className={estilos.acciones}>
          {estado && <span className={estilos.estado}>{estado}</span>}
          {acciones}
        </div>
      )}
      {menuMovil && <div className={estilos.menuMovil}>{menuMovil}</div>}
    </header>
  )
}
