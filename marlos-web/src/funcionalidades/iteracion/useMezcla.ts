import { useEffect, useRef, useState } from 'react'

const salida = (s: number) => 1 - Math.pow(1 - s, 4)

/** Interpola el tramo del eje antiguo al propuesto (1.300 ms a 1x) cuando la Adenda 2 aplica la propuesta. */
export function useMezcla(aplicado: boolean, animar: boolean, ms: number): number {
  const [m, setM] = useState(aplicado ? 1 : 0)
  const previo = useRef(aplicado)
  useEffect(() => {
    const antes = previo.current
    previo.current = aplicado
    if (!aplicado) { setM(0); return }
    if (antes || !animar) { setM(1); return }
    let cuadro = 0
    const t0 = performance.now()
    const paso = (ahora: number) => {
      const s = Math.min((ahora - t0) / ms, 1)
      setM(salida(s))
      if (s < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [aplicado, animar, ms])
  return m
}
