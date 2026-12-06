import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Boton, clases } from '../../ui'
import { PilaHojas } from './PilaHojas'
import estilos from './MesaDeCarga.module.css'

interface Props { alSoltar: (archivos: FileList) => void; children?: ReactNode; conArchivos: boolean }

/** Zona de soltar con marcas de corte de plano en las esquinas. */
export function MesaDeCarga({ alSoltar, children, conArchivos }: Props) {
  const [encima, setEncima] = useState(false)
  const entrada = useRef<HTMLInputElement>(null)
  const prevenir = (e: DragEvent) => { e.preventDefault(); e.stopPropagation() }
  return (
    <div className={clases(estilos.mesa, encima && estilos.encima)}
      onDragEnter={(e) => { prevenir(e); setEncima(true) }} onDragOver={prevenir}
      onDragLeave={(e) => { prevenir(e); if (e.currentTarget === e.target) setEncima(false) }}
      onDrop={(e) => { prevenir(e); setEncima(false); if (e.dataTransfer.files.length) alSoltar(e.dataTransfer.files) }}>
      <div className={estilos.marco}>
        <i className={estilos.esquina} aria-hidden="true" /><i className={estilos.esquina} aria-hidden="true" />
        <i className={estilos.esquina} aria-hidden="true" /><i className={estilos.esquina} aria-hidden="true" />
        {conArchivos ? children : (
          <div className={estilos.contenido}>
            <p className={estilos.paso}>Paso 1, material</p>
            <h1 className={estilos.titular}>{encima ? 'Suéltalos.' : 'Suelta aquí el EIA completo.'}</h1>
            <PilaHojas />
            <p className={estilos.texto}>PDF o ZIP, con capítulos, anexos y apéndices. Marlos convierte cada documento a texto, lo conecta
              con los demás y te avisa qué cita el EIA que no viene en el material.</p>
            <div className={estilos.acciones}>
              <Boton variante="primario" tamano="grande" onClick={() => entrada.current?.click()}>Elegir archivos</Boton>
              <span>o arrástralos a esta mesa</span>
            </div>
          </div>
        )}
      </div>
      <input ref={entrada} type="file" multiple accept=".pdf,.zip,application/pdf,application/zip" className="sr" tabIndex={-1}
        aria-label="Elegir archivos del EIA" onChange={(e) => { if (e.target.files?.length) alSoltar(e.target.files); e.target.value = '' }} />
    </div>
  )
}
