/* Reloj del reproductor: avanza t con requestAnimationFrame a la velocidad elegida (1x, 2x, 4x). Se pausa solo con la
   pestaña oculta y, al volver, no salta eventos (el paso de cada cuadro tiene tope de 0,1 s). */
import { useCallback, useEffect, useRef, useState } from 'react'

export type Velocidad = 1 | 2 | 4

export interface Reloj {
  t: number
  velocidad: Velocidad
  reproduciendo: boolean
  terminado: boolean
  alternar: () => void
  irA: (t: number) => void
  setVelocidad: (v: Velocidad) => void
}

export function useReloj(total: number, autoplay: boolean): Reloj {
  const [t, setT] = useState(0)
  const [velocidad, setVelocidad] = useState<Velocidad>(1)
  const [reproduciendo, setReproduciendo] = useState(autoplay)
  const vel = useRef(velocidad)
  vel.current = velocidad

  useEffect(() => {
    if (!reproduciendo) return
    let cuadro = 0, previo = performance.now()
    const paso = (ahora: number) => {
      const dt = Math.min((ahora - previo) / 1000, 0.1)
      previo = ahora
      setT((x) => {
        const sig = Math.min(x + dt * vel.current, total)
        if (sig >= total) setReproduciendo(false)
        return sig
      })
      cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    const alOcultar = () => { if (document.hidden) setReproduciendo(false) }
    document.addEventListener('visibilitychange', alOcultar)
    return () => { cancelAnimationFrame(cuadro); document.removeEventListener('visibilitychange', alOcultar) }
  }, [reproduciendo, total])

  const terminado = t >= total
  const alternar = useCallback(() => {
    if (terminado) { setT(0); setReproduciendo(true) } else setReproduciendo((r) => !r)
  }, [terminado])
  const irA = useCallback((x: number) => setT(Math.min(Math.max(x, 0), total)), [total])
  return { t, velocidad, reproduciendo, terminado, alternar, irA, setVelocidad }
}
