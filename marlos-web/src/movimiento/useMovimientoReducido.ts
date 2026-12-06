import { useSyncExternalStore } from 'react'

const consulta = () => window.matchMedia('(prefers-reduced-motion: reduce)')
const suscribir = (cb: () => void) => {
  const m = consulta()
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

/** true si el sistema pide movimiento reducido: mismo estado final, sin trayectos. */
export function useMovimientoReducido(): boolean {
  return useSyncExternalStore(suscribir, () => consulta().matches, () => false)
}
