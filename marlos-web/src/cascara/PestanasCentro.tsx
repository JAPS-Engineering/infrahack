import { useId, useState } from 'react'
import type { VistaCorrida } from '../rutas/ruta'
import { clases } from '../ui'
import estilos from './PestanasCentro.module.css'

interface Pestana { vista: VistaCorrida; nombre: string; cuenta?: number; deshabilitada?: string }

/** Pestañas flotantes de la vista central (Grafo, ICSARA, Comparación). Una deshabilitada explica por qué al enfocarla. */
export function PestanasCentro({ pestanas, actual, alElegir }: { pestanas: Pestana[]; actual: VistaCorrida; alElegir: (v: VistaCorrida) => void }) {
  const [explica, setExplica] = useState<string | null>(null)
  const id = useId()
  const mover = (desde: number, paso: number) => {
    const habiles = pestanas.filter((p) => !p.deshabilitada)
    const i = habiles.findIndex((p) => p.vista === pestanas[desde]?.vista)
    const sig = habiles[(i + paso + habiles.length) % habiles.length]
    if (sig) alElegir(sig.vista)
  }
  return (
    <div className={estilos.contenedor}>
      <div className={estilos.pestanas} role="tablist" aria-label="Vista central">
        {pestanas.map((p, i) => (
          <button key={p.vista} role="tab" type="button" aria-selected={p.vista === actual}
            aria-disabled={p.deshabilitada ? true : undefined} tabIndex={p.vista === actual || p.deshabilitada ? 0 : -1}
            aria-describedby={p.deshabilitada ? id : undefined}
            className={clases(p.deshabilitada && estilos.deshabilitada)}
            onFocus={() => setExplica(p.deshabilitada ?? null)} onBlur={() => setExplica(null)}
            onMouseEnter={() => p.deshabilitada && setExplica(p.deshabilitada)} onMouseLeave={() => setExplica(null)}
            onClick={() => !p.deshabilitada && alElegir(p.vista)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') { e.preventDefault(); mover(i, 1) }
              if (e.key === 'ArrowLeft') { e.preventDefault(); mover(i, -1) }
            }}>
            {p.nombre}{p.cuenta != null && <span className={estilos.cuenta}>{p.cuenta}</span>}
          </button>
        ))}
      </div>
      <p id={id} className={clases(estilos.explica, !explica && 'sr')} role="status">{explica ?? ''}</p>
    </div>
  )
}
