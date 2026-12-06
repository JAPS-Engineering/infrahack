import { useId } from 'react'
import type { CapaId } from './contenido'

type Clave = CapaId | 'choque' | 'propuesta'

/** Muestra del trazo de cada capa en la leyenda: la misma forma que en el mapa. */
export function MuestraCapa({ capa }: { capa: Clave }) {
  const id = useId().replace(/:/g, '')
  const dibujo: Record<Clave, JSX.Element> = {
    bosque: <><defs><pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="var(--m-bosque-fondo)" /><circle cx="2.5" cy="2.5" r="1" fill="var(--m-bosque)" /></pattern></defs>
      <rect x="1" y="2" width="28" height="12" fill={`url(#${id})`} stroke="var(--m-bosque)" strokeWidth="1.2" /></>,
    bosqueEia: <rect x="1" y="2" width="28" height="12" fill="var(--m-bosque-eia)" stroke="var(--m-bosque)" strokeWidth="1.2" strokeDasharray="3 2" />,
    franja: <><defs><pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="var(--m-franja)" strokeWidth="1" /></pattern></defs>
      <rect x="1" y="2" width="28" height="12" fill={`url(#${id})`} /></>,
    caminos: <line x1="2" y1="8" x2="28" y2="8" stroke="var(--m-camino)" strokeWidth="5" strokeLinecap="round" />,
    reemplazados: <rect x="1" y="4" width="28" height="8" fill="none" stroke="var(--tinta-3)" strokeWidth="1.2" strokeDasharray="4 3" />,
    cauces: <path d="M2 11c6-6 10 2 15-3s8-2 11-3" fill="none" stroke="var(--m-cauce)" strokeWidth="1.6" strokeLinecap="round" />,
    zonas: <rect x="1" y="2" width="28" height="12" fill="var(--m-zona)" stroke="var(--linea-fuerte)" strokeDasharray="4 2" />,
    choque: <><line x1="5" y1="8" x2="25" y2="8" stroke="var(--hallazgo)" strokeWidth="2" /><circle cx="5" cy="8" r="2.6" fill="var(--hallazgo)" /><circle cx="25" cy="8" r="2.6" fill="var(--hallazgo)" /></>,
    propuesta: <><line x1="3" y1="8" x2="27" y2="8" stroke="var(--m-propuesta)" strokeWidth="8" /><line x1="3" y1="8" x2="27" y2="8" stroke="var(--m-propuesta-interior)" strokeWidth="5" />
      <line x1="3" y1="8" x2="27" y2="8" stroke="var(--m-propuesta)" strokeWidth="1" strokeDasharray="1 3" strokeLinecap="round" /></>,
  }
  return <svg width="30" height="16" viewBox="0 0 30 16" aria-hidden="true">{dibujo[capa]}</svg>
}
