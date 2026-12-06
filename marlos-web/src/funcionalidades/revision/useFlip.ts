/* FLIP: cuando entra una ficha arriba, las demás bajan con transición en vez de saltar (solo transform). */
import { useLayoutEffect, useRef, type RefObject } from 'react'

export function useFlip(lista: RefObject<HTMLElement>, clave: unknown, activo: boolean): void {
  const previas = useRef(new Map<string, number>())
  useLayoutEffect(() => {
    const el = lista.current
    if (!el) return
    const hijos = [...el.querySelectorAll<HTMLElement>(':scope > li[data-hallazgo]')].slice(0, 20)
    const nuevas = new Map<string, number>()
    for (const h of hijos) nuevas.set(h.dataset.hallazgo!, h.offsetTop)
    if (activo) {
      for (const h of hijos) {
        const antes = previas.current.get(h.dataset.hallazgo!)
        const ahora = nuevas.get(h.dataset.hallazgo!)!
        if (antes == null || antes === ahora) continue
        h.animate([{ transform: `translateY(${antes - ahora}px)` }, { transform: 'translateY(0)' }],
          { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
      }
    }
    previas.current = nuevas
  }, [lista, clave, activo])
}
