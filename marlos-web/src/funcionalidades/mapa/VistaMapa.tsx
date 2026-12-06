import { useEffect, useRef } from 'react'
import { useEsMovil } from '../../movimiento/useEsMovil'
import { Boton, Muestra } from '../../ui'
import { CajetinMapa } from './CajetinMapa'
import { HONESTIDAD, VERSIONES } from './contenido'
import { HojaMapa } from './HojaMapa'
import { MapaArgos } from './MapaArgos'
import { SelectorVersion } from './SelectorVersion'
import type { DatosArgos } from './useArgos'
import type { VistaMapaEstado } from './useVistaMapa'
import estilos from './VistaMapa.module.css'

const DESPLAZAR_ESCRITORIO: [number, number] = [0.07, 0.02]
const DESPLAZAR_MOVIL: [number, number] = [0.04, 0.16]

interface Props { datos: DatosArgos; mapa: VistaMapaEstado; alVerProblemas: () => void }

/** Centro de la pestaña Mapa (lámina 08): selector de versión, el plano a toda la mesa, cajetín, escala y zoom. */
export function VistaMapa({ datos, mapa, alVerProblemas }: Props) {
  const movil = useEsMovil()
  const reintentar = useRef<HTMLButtonElement>(null)
  const { geometria: G, errorGeometria } = datos
  const { D, caja, version } = mapa
  useEffect(() => { if (errorGeometria) reintentar.current?.focus() }, [errorGeometria])
  return (
    <div className={estilos.vista}>
      {G && D && caja ? (
        <MapaArgos G={G} D={D} version={version} capas={mapa.capas} caja={caja} desplazar={movil ? DESPLAZAR_MOVIL : DESPLAZAR_ESCRITORIO}
          seleccion={mapa.activo?.enMapa ? mapa.activo.objetos : null} rotulos={{ cotas: true, nombres: true, compacto: movil }} fallan
          etiqueta={`Mapa del proyecto, versión ${VERSIONES[version]!.nombre}`} controles={!movil} alEscape={mapa.soltar} />
      ) : (
        <div className={estilos.cargando} role="status">{errorGeometria ? '' : 'Cargando la cartografía del expediente'}</div>
      )}
      <SelectorVersion version={version} conPropuesta={mapa.conPropuesta} alElegir={mapa.elegirVersion} />
      <Muestra className={estilos.muestraMovil}>{HONESTIDAD.corto}</Muestra>
      {errorGeometria && (
        <div className={estilos.error} role="alert">
          <p>No se pudo leer la cartografía (geometria.json). Los hallazgos siguen disponibles.</p>
          <Boton ref={reintentar} onClick={datos.reintentar}>Reintentar</Boton>
        </div>
      )}
      {G && <CajetinMapa G={G} v={version} />}
      {mapa.activo && <HojaMapa h={mapa.activo} alAbrir={alVerProblemas} />}
    </div>
  )
}
