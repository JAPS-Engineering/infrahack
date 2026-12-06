import type { Reloj, Velocidad } from './useReloj'
import estilos from './LineaTiempo.module.css'

const VELOCIDADES: Velocidad[] = [1, 2, 4]

/** Reproducir o pausar (44 px, `tinta`) y la velocidad como grupo de botones con aria-pressed. */
export function Reproductor({ reloj }: { reloj: Reloj }) {
  const nombre = reloj.reproduciendo ? 'Pausar (espacio)' : reloj.terminado ? 'Repetir' : 'Reproducir (espacio)'
  return (
    <div className={estilos.ctl}>
      <button type="button" className={estilos.reproducir} onClick={reloj.alternar} aria-label={nombre} title={nombre}>
        {reloj.reproduciendo
          ? <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" fill="currentColor" /><rect x="9.4" y="2" width="3.6" height="12" fill="currentColor" /></svg>
          : reloj.terminado
            ? <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8a4.5 4.5 0 1 0 1.4-3.3M3.5 2.5v3h3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            : <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>}
      </button>
      <div className={estilos.velocidad} role="group" aria-label="Velocidad">
        {VELOCIDADES.map((v) => (
          <button key={v} type="button" aria-pressed={reloj.velocidad === v} onClick={() => reloj.setVelocidad(v)}>{v}x</button>
        ))}
      </div>
    </div>
  )
}
