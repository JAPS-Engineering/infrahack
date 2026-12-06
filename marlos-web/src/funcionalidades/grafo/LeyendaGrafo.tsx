import { useState } from 'react'
import type { Verbo } from '../../api/tipos'
import { useCapas } from './capas'
import estilos from './LeyendaGrafo.module.css'

const muestra = (contenido: JSX.Element) => <svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true">{contenido}</svg>
const trazo = (contenido: JSX.Element) => <svg width="26" height="14" aria-hidden="true">{contenido}</svg>

const TRAZOS: [Verbo, string, JSX.Element][] = [
  ['parte_de', 'Parte de', <line key="p" x1="0" y1="7" x2="26" y2="7" stroke="var(--tinta-3)" strokeWidth="1.2" />],
  ['remite_a', 'Remite a', <g key="r"><line x1="0" y1="7" x2="22" y2="7" stroke="var(--linea-fuerte)" /><circle cx="23" cy="7" r="2" fill="var(--linea-fuerte)" /></g>],
  ['trata_tema', 'Trata el tema', <line key="t" x1="0" y1="7" x2="26" y2="7" stroke="var(--linea-fuerte)" strokeWidth="1.3" strokeDasharray="1 4" strokeLinecap="round" />],
  ['pas', 'PAS', <g key="s"><line x1="0" y1="7" x2="26" y2="7" stroke="var(--tinta)" strokeWidth="3" /><line x1="0" y1="7" x2="26" y2="7" stroke="var(--lienzo)" strokeWidth="1" /></g>],
]

/** Leyenda de formas y trazos; dentro del grafo, los trazos son también el control de capas de relaciones
    (DESIGN.md 4.4). Abierta en el entrelazado; plegada en la Revisión. */
export function LeyendaGrafo({ abiertaAlInicio, conAgentes }: { abiertaAlInicio: boolean; conAgentes?: boolean }) {
  const [abierta, setAbierta] = useState(abiertaAlInicio)
  const capas = useCapas()
  if (!abierta) {
    return (
      <button type="button" className={estilos.boton} onClick={() => setAbierta(true)} aria-expanded="false">
        <span className={estilos.muestras} aria-hidden="true">
          {muestra(<circle r="5" fill="var(--tinta)" />)}
          {muestra(<rect x="-5" y="-5" width="10" height="10" rx="2" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.5" />)}
          {muestra(<circle r="5" fill="var(--faltante-suave)" stroke="var(--faltante)" strokeWidth="1.4" strokeDasharray="2.6 2" />)}
        </span>
        {capas ? 'Leyenda y relaciones' : 'Leyenda'}
      </button>
    )
  }
  return (
    <div className={estilos.leyenda} role="group" aria-label="Leyenda del grafo">
      <span>{muestra(<circle r="7" fill="var(--tinta)" />)}Capítulo</span>
      <span>{muestra(<><circle cx="-2" cy="2" r="5.5" fill="var(--tinta)" /><circle cx="5.2" cy="-4.6" r="3.2" fill="var(--tinta-2)" /></>)}Capítulo en partes</span>
      <span>{muestra(<rect x="-6" y="-6" width="12" height="12" rx="2" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.6" />)}Anexo</span>
      <span>{muestra(<rect x="-4" y="-4" width="8" height="8" rx="1" fill="var(--tinta-3)" />)}Apéndice</span>
      <span>{muestra(<circle r="4.5" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.4" />)}Documento suelto</span>
      <span>{muestra(<circle r="7" fill="var(--faltante-suave)" stroke="var(--faltante)" strokeWidth="1.5" strokeDasharray="3 2.4" />)}Faltante: citado, no entregado</span>
      <div className={estilos.capas} role="group" aria-label="Relaciones a la vista">
        <span className={estilos.rotuloCapas}>Relaciones a la vista</span>
        {TRAZOS.map(([verbo, nombre, dibujo]) => capas
          ? <button key={verbo} type="button" className={estilos.capa} aria-pressed={capas.capas.has(verbo)} onClick={() => capas.alternar(verbo)}>{trazo(dibujo)}{nombre}</button>
          : <span key={verbo}>{trazo(dibujo)}{nombre}</span>)}
        <span className={estilos.nota}>Las de un documento se ven al pasar sobre él o al elegirlo.</span>
      </div>
      {conAgentes && <span>{trazo(<><line x1="0" y1="7" x2="26" y2="7" stroke="var(--o-dga)" strokeWidth="2" /><circle cx="9" cy="7" r="2.4" fill="var(--o-dga)" /><circle cx="18" cy="7" r="2.1" fill="var(--o-dga)" /></>)}Agente leyendo</span>}
      <button type="button" className={estilos.plegar} onClick={() => setAbierta(false)} aria-expanded="true">Plegar leyenda</button>
    </div>
  )
}
