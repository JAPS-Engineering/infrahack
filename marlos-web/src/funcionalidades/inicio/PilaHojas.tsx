/** Pila de hojas del expediente; la última, ocre punteada: lo que faltará. */
export function PilaHojas({ ancho = 176 }: { ancho?: number }) {
  return (
    <svg width={ancho} height={ancho * 0.48} viewBox="0 0 176 84" aria-hidden="true">
      <rect x="1" y="8" width="44" height="70" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.2" />
      <path d="M9 22h28M9 28h28M9 34h20" stroke="var(--tinta-3)" strokeWidth="1" />
      <g transform="rotate(-3 62 40)"><rect x="40" y="4" width="46" height="74" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.2" />
        <path d="M49 18h28M49 24h28M49 30h18" stroke="var(--tinta-3)" strokeWidth="1" /></g>
      <g transform="rotate(4 100 44)"><rect x="80" y="10" width="44" height="70" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.2" />
        <path d="M89 24h26M89 30h26M89 36h16" stroke="var(--tinta-3)" strokeWidth="1" /></g>
      <rect x="122" y="8" width="52" height="70" fill="var(--faltante-suave)" stroke="var(--faltante)" strokeWidth="1.2" strokeDasharray="3 2.4" />
    </svg>
  )
}
