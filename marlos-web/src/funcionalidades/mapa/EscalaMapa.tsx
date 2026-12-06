import estilos from './MapaArgos.module.css'

const LARGOS = [10, 20, 50, 100, 200, 500, 1000]
/** Escala gráfica con un largo redondo que quepa en `maxPx` (110 en la mesa ancha, 60 en la angosta): con el zoom la
    barra no crece hasta meterse bajo el cajetín. Norte arriba (el mapa tiene y invertida). */
export function EscalaMapa({ k, maxPx = 110 }: { k: number; maxPx?: number }) {
  const metros = [...LARGOS].reverse().find((m) => m * k <= maxPx) ?? LARGOS[0]!
  return (
    <div className={estilos.escala} aria-hidden="true">
      <i style={{ width: `${Math.round(metros * k)}px` }} />{metros >= 1000 ? `${metros / 1000} km` : `${metros} m`}
      <svg width="14" height="20" viewBox="0 0 14 20"><path d="M7 1l5 12H2z" fill="var(--tinta)" /><text x="7" y="19.5" fontSize="7" fontWeight="700" textAnchor="middle" fill="var(--tinta)">N</text></svg>
    </div>
  )
}
