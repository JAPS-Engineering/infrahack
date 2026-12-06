import { useEffect, useRef, useState } from 'react'
import { clases } from '../ui'
import estilos from './PestanasMovil.module.css'

export type PestanaMovil = 'grafo' | 'mapa' | 'problemas' | 'icsara'

const ICONOS: Record<PestanaMovil, JSX.Element> = {
  grafo: <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="7" r="3" fill="currentColor" /><rect x="15" y="4" width="6" height="6" rx="1" fill="none" stroke="currentColor" strokeWidth="1.8" /><circle cx="14" cy="18" r="3" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8.5 8.5l4 7M9 7h6" stroke="currentColor" strokeWidth="1.4" /></svg>,
  mapa: <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /><path d="M9 4v14M15 6v14" stroke="currentColor" strokeWidth="1.4" /></svg>,
  problemas: <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14M5 10h14M5 15h9M5 20h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>,
  icsara: <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4" stroke="currentColor" strokeWidth="1.5" /></svg>,
}
const NOMBRES: Record<PestanaMovil, string> = { grafo: 'Grafo', mapa: 'Mapa', problemas: 'Problemas', icsara: 'ICSARA' }

interface Props { actual: PestanaMovil; problemas: number; conMapa?: boolean; alElegir: (p: PestanaMovil) => void }

/** Barra inferior de 60 px en 390 con el contador de problemas en bermellón. Mapa entra solo si hay datos de Argos. */
export function PestanasMovil({ actual, problemas, conMapa, alElegir }: Props) {
  const [late, setLate] = useState(false)
  const previo = useRef(problemas)
  useEffect(() => {
    if (problemas > previo.current) setLate(true)
    previo.current = problemas
  }, [problemas])
  return (
    <nav className={clases(estilos.barra, conMapa && estilos.cuatro)} role="tablist" aria-label="Vistas">
      {(Object.keys(NOMBRES) as PestanaMovil[]).filter((k) => conMapa || k !== 'mapa').map((k) => (
        <button key={k} type="button" role="tab" aria-selected={k === actual} onClick={() => alElegir(k)}>
          {ICONOS[k]}{NOMBRES[k]}
          {k === 'problemas' && problemas > 0 && (
            <span className={late ? estilos.globoLate : estilos.globo} onAnimationEnd={() => setLate(false)}>
              {problemas}<span className="sr"> problemas</span>
            </span>
          )}
        </button>
      ))}
    </nav>
  )
}
