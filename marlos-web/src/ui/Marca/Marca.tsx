import estilos from './Marca.module.css'

/** Marca de Marlos: el oficio con el punto bermellón. Lleva al inicio. */
export function Marca({ ocultarPalabraEnMovil }: { ocultarPalabraEnMovil?: boolean }) {
  return (
    <a className={estilos.marca} href="#/" aria-label="Marlos, inicio">
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <rect x="3" y="5" width="12" height="15" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M6 10h6M6 13.5h4" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="20" cy="8" r="4.2" fill="var(--hallazgo)" />
        <path d="M17.2 10.6L14 13" stroke="var(--hallazgo)" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className={ocultarPalabraEnMovil ? estilos.palabraEscritorio : undefined}>Marlos</span>
    </a>
  )
}
