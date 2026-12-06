import { clases } from '../clases'
import { useTema } from '../useTema'
import estilos from './BotonTema.module.css'

const SOL = (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
  </svg>
)
const LUNA = (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z" />
  </svg>
)

/** Interruptor de modo oscuro: el icono muestra el modo actual y aria-pressed dice si el oscuro está activo. */
export function BotonTema({ className }: { className?: string }) {
  const { tema, alternar } = useTema()
  const oscuro = tema === 'oscuro'
  return (
    <button type="button" className={clases(estilos.boton, className)} onClick={alternar}
      aria-pressed={oscuro} aria-label="Modo oscuro" title={oscuro ? 'Modo oscuro activo, pasar a modo claro' : 'Modo claro activo, pasar a modo oscuro'}>
      {oscuro ? LUNA : SOL}
    </button>
  )
}
