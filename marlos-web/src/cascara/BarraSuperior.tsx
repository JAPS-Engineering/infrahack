import type { ReactNode } from 'react'
import { Marca } from '../ui'
import { RielDePasos } from './RielDePasos'
import estilos from './BarraSuperior.module.css'

interface Props { paso: number; nombre?: string; subtitulo?: string; estado?: ReactNode; acciones?: ReactNode; menuMovil?: ReactNode }

export function BarraSuperior({ paso, nombre, subtitulo, estado, acciones, menuMovil }: Props) {
  return (
    <header className={estilos.barra}>
      <a className={estilos.saltar} href="#contenido">Saltar al contenido</a>
      <Marca ocultarPalabraEnMovil={!!nombre} />
      {nombre && (
        <div className={estilos.proyecto}>
          <b title={nombre}>{nombre}</b>
          {subtitulo && <span>{subtitulo}</span>}
        </div>
      )}
      <RielDePasos paso={paso} />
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
