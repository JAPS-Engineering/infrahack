import { Boton, Pista, clases } from '../../ui'
import type { ArchivoSubida } from './useSubida'
import estilos from './ListaSubida.module.css'

const ESTADO: Record<ArchivoSubida['estado'], string> = {
  'en-cola': 'En cola', subiendo: 'Subiendo', subido: 'Subido; pasa a texto al entrelazar',
  cortada: 'La subida se cortó. Vuelve a intentarlo.', rechazado: 'No es PDF ni ZIP: no se sube',
}

const tamano = (b: number) => (b > 1e6 ? `${(b / 1e6).toLocaleString('es-CL', { maximumFractionDigits: 1 })} MB` : `${Math.ceil(b / 1e3)} kB`)

interface Props { titulo: string; archivos: ArchivoSubida[]; subiendo: boolean; alQuitar: (n: string) => void; alReintentar: () => void }

/** Lista de archivos con estado escrito y pista de progreso. */
export function ListaSubida({ titulo, archivos, subiendo, alQuitar, alReintentar }: Props) {
  return (
    <div className={estilos.subida}>
      <p className={estilos.paso}>Paso 1, material</p>
      <h1 className={estilos.titular}>{titulo || 'Proyecto nuevo'}</h1>
      <p className={estilos.resumen}>{archivos.length} {archivos.length === 1 ? 'archivo' : 'archivos'}. Al entrelazar, cada uno pasa
        a texto por página; los escaneados van a OCR.</p>
      <ul className={estilos.lista}>
        {archivos.map((a) => (
          <li key={a.archivo.name} className={clases(estilos[a.estado.replace('-', '')])}>
            <span className={estilos.hoja} aria-hidden="true" />
            <div className={estilos.que}>
              <b>{a.archivo.name}</b>
              <span className={estilos.estado}>{ESTADO[a.estado]}</span>
              {a.estado === 'subiendo' && <Pista avance={a.avance} etiqueta={`Subida de ${a.archivo.name}`} />}
            </div>
            <span className={estilos.lado}>
              {a.estado === 'cortada' ? <Boton tamano="compacto" onClick={alReintentar}>Reintentar</Boton>
                : !subiendo && a.estado !== 'subido' ? <Boton variante="fantasma" tamano="compacto" onClick={() => alQuitar(a.archivo.name)}
                  aria-label={`Quitar ${a.archivo.name}`}>Quitar</Boton>
                : tamano(a.archivo.size)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
