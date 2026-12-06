import { useCallback, useSyncExternalStore } from 'react'
import { escribirRuta, leerRuta, type Ruta } from './ruta'

const suscribir = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
const leer = () => window.location.hash + '|' + window.location.search

export function useRuta(): [Ruta, (r: Ruta, opciones?: { reemplazar?: boolean }) => void] {
  const clave = useSyncExternalStore(suscribir, leer)
  const [hash = '', busqueda = ''] = clave.split('|')
  const ruta = leerRuta(hash, busqueda)
  const navegar = useCallback((r: Ruta, opciones?: { reemplazar?: boolean }) => {
    const destino = escribirRuta(r)
    if (opciones?.reemplazar) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search + destino)
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    } else {
      window.location.hash = destino
    }
  }, [])
  return [ruta, navegar]
}
