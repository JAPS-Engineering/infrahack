import { useId } from 'react'
import { Boton } from '../../ui'
import type { ArchivoSubida } from './useSubida'
import estilos from './PanelSubida.module.css'

interface Props { nombre: string; alNombre: (n: string) => void; archivos: ArchivoSubida[]; subiendo: boolean; error: string | null
  alEntrelazar: () => void; alAgregar: () => void }

export function PanelSubida({ nombre, alNombre, archivos, subiendo, error, alEntrelazar, alAgregar }: Props) {
  const uid = useId()
  const validos = archivos.filter((a) => a.estado !== 'rechazado').length
  const conError = archivos.filter((a) => a.estado === 'cortada' || a.estado === 'rechazado').length
  const razon = !nombre.trim() ? 'Escribe un nombre para el proyecto.' : !validos ? 'Agrega al menos un PDF o ZIP.' : null
  return (
    <div className={estilos.panel}>
      <p className={estilos.rotulo}>Proyecto</p>
      <label htmlFor={`${uid}-n`} className={estilos.etiqueta}>Nombre</label>
      <input id={`${uid}-n`} className={estilos.campo} value={nombre} onChange={(e) => alNombre(e.target.value)} autoComplete="off" />
      <dl className={estilos.cuentas}>
        <div><dt>Para subir</dt><dd>{validos} de {archivos.length}</dd></div>
        <div><dt>Con error</dt><dd className={conError ? estilos.malo : undefined}>{conError}</dd></div>
      </dl>
      <Boton variante="primario" tamano="grande" ancho disabled={!!razon || subiendo} aria-busy={subiendo}
        aria-describedby={`${uid}-razon`} onClick={alEntrelazar}>{subiendo ? 'Subiendo' : 'Subir y entrelazar'}</Boton>
      <p id={`${uid}-razon`} className={estilos.razon}>{razon ?? 'Sube todo en una sola vez; al terminar, Marlos los pasa a texto y los conecta.'}</p>
      {error && <p className={estilos.error} role="alert">{error}</p>}
      <Boton variante="fantasma" onClick={alAgregar} disabled={subiendo}>Agregar más archivos</Boton>
    </div>
  )
}
