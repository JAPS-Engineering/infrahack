/* Escala gráfica del mapa de la iteración (lámina 09: 100 m, hasta 240 px de barra). Reusa EscalaMapa; la escala sale del viewBox que el mapa
   dibuja en cada cuadro (cámara animada y zoom de teclado incluidos), no de una cuenta paralela. */
import { useEffect, useRef, useState } from 'react'
import { EscalaMapa } from '../mapa/EscalaMapa'
import estilos from './PantallaIteracion.module.css'

export function EscalaIteracion() {
  const ref = useRef<HTMLDivElement>(null)
  const [k, setK] = useState<number | null>(null)
  useEffect(() => {
    const mapa = ref.current?.parentElement
    if (!mapa) return
    let svg: SVGSVGElement | null = null
    const medir = () => {
      svg = mapa.querySelector('svg[viewBox]')
      const vb = svg?.viewBox.baseVal
      setK(svg && vb && vb.width ? svg.clientWidth / vb.width : null)
    }
    medir()
    const obs = new MutationObserver(medir)
    obs.observe(mapa, { attributes: true, attributeFilter: ['viewBox'], subtree: true, childList: true })
    const tam = new ResizeObserver(medir)
    tam.observe(mapa)
    return () => { obs.disconnect(); tam.disconnect() }
  }, [])
  return <div ref={ref} className={estilos.escala}>{k != null && <EscalaMapa k={k} maxPx={240} />}</div>
}
