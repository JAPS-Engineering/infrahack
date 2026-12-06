import estilos from './ControlesGrafo.module.css'

interface Props { pausa: boolean; alPausa: () => void; alAcercar: () => void; alAlejar: () => void; alEncuadrar: () => void }

export function ControlesGrafo({ pausa, alPausa, alAcercar, alAlejar, alEncuadrar }: Props) {
  return (
    <div className={estilos.controles} role="group" aria-label="Controles del grafo">
      <button type="button" onClick={alPausa} aria-pressed={pausa} aria-label={pausa ? 'Reanudar animación' : 'Pausar animación'} title={pausa ? 'Reanudar animación' : 'Pausar animación'}>
        {pausa
          ? <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7-4.5z" fill="currentColor" /></svg>
          : <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9M11 3.5v9" stroke="currentColor" strokeWidth="2.2" /></svg>}
      </button>
      <button type="button" onClick={alAcercar} aria-label="Acercar" title="Acercar">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" /></svg>
      </button>
      <button type="button" onClick={alAlejar} aria-label="Alejar" title="Alejar">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" strokeWidth="1.8" /></svg>
      </button>
      <button type="button" onClick={alEncuadrar} aria-label="Encuadrar todo" title="Encuadrar todo">
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      </button>
    </div>
  )
}
