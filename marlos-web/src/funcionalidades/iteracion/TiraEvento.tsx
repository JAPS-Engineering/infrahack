import type { CSSProperties } from 'react'
import { mmss } from '../../dominio/iteracion'
import { Boton } from '../../ui'
import type { Entrada } from './bitacora'
import estilos from './PantallaIteracion.module.css'

/** 390: tira de 62 px con el último evento (organismo, minuto y texto en dos líneas) y el botón Bitácora. */
export function TiraEvento({ e, alBitacora }: { e: Entrada; alBitacora: () => void }) {
  return (
    <div className={estilos.tira}>
      <div className={estilos.tiraTexto}>
        <span className={estilos.quien}><i style={{ '--c': `var(${e.token})` } as CSSProperties} aria-hidden="true" />{e.quien}
          <span className={estilos.tenue}>{e.simulado ? 'simulado, ' : ''}{mmss(e.t)}</span></span>
        <span className={estilos.lineas}>{e.texto}</span>
      </div>
      <Boton id="boton-bitacora" onClick={alBitacora}>Bitácora</Boton>
    </div>
  )
}
