import { useCallback, useEffect, useRef, useState } from 'react'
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
/** Aire entre el cajetín y lo que el encuadre deja libre sobre él. */
const AIRE_CAJETIN = 24
const DESPLAZAR_MOVIL: [number, number] = [0.04, 0.16]

/** Mide un control flotante (con ResizeObserver) y devuelve cuántos px del mapa tapa; 0 si está oculto. */
function useReserva(calcular: (el: HTMLElement) => number): [number, (el: HTMLElement | null) => void] {
  const [px, setPx] = useState(0)
  const observador = useRef<ResizeObserver | null>(null)
  const fn = useRef(calcular)
  fn.current = calcular
  const medir = useCallback((el: HTMLElement | null) => {
    observador.current?.disconnect()
    if (!el) { setPx(0); return }
    const leer = () => setPx(fn.current(el))
    leer()
    observador.current = new ResizeObserver(leer)
    observador.current.observe(el)
  }, [])
  return [px, medir]
}

interface Props { datos: DatosArgos; mapa: VistaMapaEstado; alVerProblemas: () => void }

/** Centro de la pestaña Mapa (lámina 08): selector de versión, el plano a toda la mesa, cajetín, escala y zoom. */
export function VistaMapa({ datos, mapa, alVerProblemas }: Props) {
  const movil = useEsMovil()
  const reintentar = useRef<HTMLButtonElement>(null)
  const { geometria: G, errorGeometria } = datos
  const { D, caja, version } = mapa
  useEffect(() => { if (errorGeometria) reintentar.current?.focus() }, [errorGeometria])
  // alto del cajetín (cambia con la versión y con el ancho de la mesa; 0 si está oculto)
  const [altoCajetin, medirCajetin] = useReserva((el) => (el.offsetHeight ? el.offsetHeight + AIRE_CAJETIN : 0))
  // bajo el selector de versión (con la mesa angosta baja a una segunda fila, bajo las pestañas)
  const [bajoSelector, medirSelector] = useReserva((el) => (el.offsetHeight ? el.offsetTop + el.offsetHeight + 8 : 0))
  return (
    <div className={estilos.vista}>
      {G && D && caja ? (
        <MapaArgos G={G} D={D} version={version} capas={mapa.capas} caja={caja} desplazar={movil ? DESPLAZAR_MOVIL : DESPLAZAR_ESCRITORIO} reservaArriba={movil ? 0 : bajoSelector} reservaAbajo={movil ? 0 : altoCajetin}
          seleccion={mapa.activo?.enMapa ? mapa.activo.objetos : null} rotulos={{ cotas: true, nombres: true, compacto: movil }} fallan
          etiqueta={`Mapa del proyecto, versión ${VERSIONES[version]!.nombre}`} controles={!movil} alEscape={mapa.soltar} />
      ) : (
        <div className={estilos.cargando} role="status">{errorGeometria ? '' : 'Cargando la cartografía del expediente'}</div>
      )}
      <SelectorVersion medir={medirSelector} version={version} conPropuesta={mapa.conPropuesta} alElegir={mapa.elegirVersion} />
      <Muestra className={estilos.muestraMovil}>{HONESTIDAD.corto}</Muestra>
      {errorGeometria && (
        <div className={estilos.error} role="alert">
          <p>No se pudo leer la cartografía (geometria.json). Los hallazgos siguen disponibles.</p>
          <Boton ref={reintentar} onClick={datos.reintentar}>Reintentar</Boton>
        </div>
      )}
      {G && <CajetinMapa G={G} v={version} medir={medirCajetin} />}
      {mapa.activo && <HojaMapa h={mapa.activo} alAbrir={alVerProblemas} />}
    </div>
  )
}
