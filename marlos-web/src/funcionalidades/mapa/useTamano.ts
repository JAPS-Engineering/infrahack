import { useEffect, useState, type RefObject } from 'react'

/** Ancho y alto del contenedor, con ResizeObserver. */
export function useTamano(ref: RefObject<HTMLElement>): { w: number; h: number } {
  const [t, setT] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const medir = () => setT((x) => (x.w === el.clientWidth && x.h === el.clientHeight ? x : { w: el.clientWidth, h: el.clientHeight }))
    medir()
    const obs = new ResizeObserver(medir)
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref])
  return t
}
