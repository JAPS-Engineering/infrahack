import { BarraSuperior } from '../../cascara/BarraSuperior'
import { Cascara } from '../../cascara/Cascara'
import estilos from './PantallaEspera.module.css'

/** Mientras llega el proyecto, o si no existe. */
export function PantallaEspera({ error, paso = 1 }: { error?: string | null; paso?: number }) {
  return (
    <Cascara barra={<BarraSuperior paso={paso} />} movil="centro" izquierda={null}
      centro={
        <div className={estilos.espera} role={error ? 'alert' : 'status'}>
          {error ? <><p className={estilos.titulo}>No se pudo abrir el proyecto.</p><p>{error}</p><a href="#/">Volver al inicio</a></>
            : <p>Abriendo el expediente…</p>}
        </div>
      } />
  )
}
