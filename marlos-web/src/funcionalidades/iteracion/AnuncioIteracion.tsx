import { useEffect, useRef, useState } from 'react'
import type { EstadoIteracion } from '../../dominio/iteracion'

const INTERVALO = 4000

/** Región viva: mientras se reproduce solo anuncia el cambio de etapa y cada observación o resolución, uno cada 4 s. */
export function AnuncioIteracion({ s, etapa, reproduciendo }: { s: EstadoIteracion; etapa: string; reproduciendo: boolean }) {
  const [texto, setTexto] = useState('')
  const ultimo = useRef({ clave: '', cuando: 0 })
  const obs = Object.values(s.observaciones)
  const resueltas = obs.filter((o) => o.resueltaEn != null).length
  const clave = `${s.etapa}|${obs.length}|${resueltas}|${s.rca}`
  useEffect(() => {
    const ahora = performance.now()
    if (clave === ultimo.current.clave || (reproduciendo && ahora - ultimo.current.cuando < INTERVALO)) return
    ultimo.current = { clave, cuando: ahora }
    const nueva = [...obs].sort((a, b) => b.abiertaEn - a.abiertaEn)[0]
    setTexto(s.rca ? 'RCA favorable con condiciones, simulada.'
      : `${etapa}. ${obs.length - resueltas} observaciones abiertas, ${resueltas} resueltas${nueva ? `; la última, N.º ${nueva.n} de ${nueva.org}` : ''}.`)
  }, [clave, reproduciendo, etapa, obs, resueltas, s.rca])
  return <p className="sr" aria-live="polite">{texto}</p>
}
