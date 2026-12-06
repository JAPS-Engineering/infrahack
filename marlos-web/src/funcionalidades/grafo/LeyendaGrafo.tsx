import { useState } from 'react'
import estilos from './LeyendaGrafo.module.css'

const muestra = (contenido: JSX.Element) => <svg width="18" height="18" viewBox="-9 -9 18 18" aria-hidden="true">{contenido}</svg>
const trazo = (contenido: JSX.Element) => <svg width="26" height="14" aria-hidden="true">{contenido}</svg>

/** Leyenda de formas y trazos. Abierta en el entrelazado; plegada en la Revisión. */
export function LeyendaGrafo({ abiertaAlInicio, conAgentes }: { abiertaAlInicio: boolean; conAgentes?: boolean }) {
  const [abierta, setAbierta] = useState(abiertaAlInicio)
  if (!abierta) {
    return (
      <button type="button" className={estilos.boton} onClick={() => setAbierta(true)} aria-expanded="false">
        <span className={estilos.muestras} aria-hidden="true">
          {muestra(<circle r="5" fill="var(--tinta)" />)}
          {muestra(<rect x="-5" y="-5" width="10" height="10" rx="2" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.5" />)}
          {muestra(<circle r="5" fill="var(--faltante-suave)" stroke="var(--faltante)" strokeWidth="1.4" strokeDasharray="2.6 2" />)}
        </span>
        Leyenda
      </button>
    )
  }
  return (
    <div className={estilos.leyenda} role="group" aria-label="Leyenda del grafo">
      <span>{muestra(<circle r="7" fill="var(--tinta)" />)}Capítulo</span>
      <span>{muestra(<rect x="-6" y="-6" width="12" height="12" rx="2" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.6" />)}Anexo</span>
      <span>{muestra(<rect x="-4" y="-4" width="8" height="8" rx="1" fill="var(--tinta-3)" />)}Apéndice</span>
      <span>{muestra(<circle r="4.5" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.4" />)}Documento suelto</span>
      <span>{muestra(<circle r="7" fill="var(--faltante-suave)" stroke="var(--faltante)" strokeWidth="1.5" strokeDasharray="3 2.4" />)}Faltante: citado, no entregado</span>
      <span>{trazo(<line x1="0" y1="7" x2="26" y2="7" stroke="var(--tinta-3)" strokeWidth="1.2" />)}Parte de</span>
      <span>{trazo(<><line x1="0" y1="7" x2="22" y2="7" stroke="var(--linea-fuerte)" /><circle cx="23" cy="7" r="2" fill="var(--linea-fuerte)" /></>)}Remite a</span>
      <span>{trazo(<line x1="0" y1="7" x2="26" y2="7" stroke="var(--linea-fuerte)" strokeWidth="1.3" strokeDasharray="1 4" strokeLinecap="round" />)}Trata el tema</span>
      <span>{trazo(<><line x1="0" y1="7" x2="26" y2="7" stroke="var(--tinta)" strokeWidth="3" /><line x1="0" y1="7" x2="26" y2="7" stroke="var(--lienzo)" strokeWidth="1" /></>)}PAS</span>
      {conAgentes && <span>{trazo(<><line x1="0" y1="7" x2="26" y2="7" stroke="var(--o-dga)" strokeWidth="2" /><circle cx="9" cy="7" r="2.4" fill="var(--o-dga)" /><circle cx="18" cy="7" r="2.1" fill="var(--o-dga)" /></>)}Agente leyendo</span>}
      <button type="button" className={estilos.plegar} onClick={() => setAbierta(false)} aria-expanded="true">Plegar leyenda</button>
    </div>
  )
}
