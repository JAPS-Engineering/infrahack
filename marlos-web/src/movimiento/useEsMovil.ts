import { useSyncExternalStore } from 'react'

const consulta = () => window.matchMedia('(max-width: 720px)')
const suscribir = (cb: () => void) => {
  const m = consulta()
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}

export function useEsMovil(): boolean {
  return useSyncExternalStore(suscribir, () => consulta().matches, () => false)
}
