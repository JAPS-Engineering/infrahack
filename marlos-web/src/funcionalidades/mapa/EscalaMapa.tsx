import estilos from './MapaArgos.module.css'

/** Escala gráfica de 100 m y norte (el mapa tiene y invertida: el norte queda arriba). */
export function EscalaMapa({ k }: { k: number }) {
  return (
    <div className={estilos.escala} aria-hidden="true">
      <i style={{ width: `${Math.round(100 * k)}px` }} />100 m
      <svg width="14" height="20" viewBox="0 0 14 20"><path d="M7 1l5 12H2z" fill="var(--tinta)" /><text x="7" y="19.5" fontSize="7" fontWeight="700" textAnchor="middle" fill="var(--tinta)">N</text></svg>
    </div>
  )
}
