/* Cámara del mapa: interpola el viewBox hacia el encuadre pedido con la curva de salida. Con movimiento reducido cambia
   de una vez. Si cambia la proporción (el contenedor cambió de tamaño), salta sin vuelo. */
import { useEffect, useRef, useState } from 'react'
import { interpolarCaja, type Caja } from './geometria'

const salida = (s: number) => 1 - Math.pow(1 - s, 4)

export function useCajaAnimada(objetivo: Caja | null, ms: number, reducido: boolean): Caja | null {
  const clave = objetivo ? objetivo.map((n) => n.toFixed(2)).join(' ') : ''
  const [caja, setCaja] = useState<Caja | null>(objetivo)
  const actual = useRef<Caja | null>(objetivo)

  useEffect(() => {
    if (!clave) return
    const destino = clave.split(' ').map(Number) as Caja
    const desde = actual.current
    const misma = desde && Math.abs(desde[2] / desde[3] - destino[2] / destino[3]) < 0.01
    if (!desde || !misma || reducido || ms <= 0) { actual.current = destino; setCaja(destino); return }
    let cuadro = 0
    const t0 = performance.now()
    const paso = (ahora: number) => {
      const s = Math.min((ahora - t0) / ms, 1)
      const c = interpolarCaja(desde, destino, salida(s))
      actual.current = c
      setCaja(c)
      if (s < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [clave, ms, reducido])

  return caja
}
