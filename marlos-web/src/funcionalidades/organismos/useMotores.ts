/* Disponibilidad de cada motor y estimación de la corrida (POST /estimar). Claude y Codex responden 422 hasta el hito 6. */
import { useEffect, useState } from 'react'
import { api, ErrorApi } from '../../api/cliente'
import type { Estimacion, Motor } from '../../api/tipos'

export const MOTORES: { id: Motor; nombre: string; hace: string }[] = [
  { id: 'inkling', nombre: 'inkling', hace: 'Lee por trozos con página y documento. Hasta 6 agentes a la vez.' },
  { id: 'claude', nombre: 'Claude', hace: 'Abre, busca y lee archivos del EIA en una carpeta aislada por agente.' },
  { id: 'codex', nombre: 'Codex', hace: 'Recorre el EIA con comandos de lectura en su carpeta aislada.' },
  { id: 'falso', nombre: 'Falso', hace: 'Repite un guion grabado, sin costo. Sirve para probar la interfaz.' },
]

/** Texto para un motor que el servidor rechaza con 422 ("llega en el hito 6"). */
export function textoNoDisponible(mensaje: string): string {
  return `No disponible todavía: ${mensaje.replace(/^el motor \w+ /, '').replace(/ \(.*\)$/, '')}.`
}

export function useEstimacion(p: string, motor: Motor, organismos: string[]): { est: Estimacion | null; calculando: boolean; error: string | null; noDisponible: string | null } {
  const [est, setEst] = useState<Estimacion | null>(null)
  const [calculando, setCalculando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [noDisponible, setNoDisponible] = useState<string | null>(null)
  const clave = organismos.join('|')
  useEffect(() => {
    if (!clave) { setEst(null); return }
    let vivo = true
    setCalculando(true)
    const t = window.setTimeout(() => {
      api.estimar(p, motor, clave.split('|'))
        .then((x) => { if (vivo) { setEst(x); setError(null); setNoDisponible(null) } })
        .catch((e: unknown) => {
          if (!vivo) return
          setEst(null)
          const no = e instanceof ErrorApi && e.estado === 422
          setNoDisponible(no ? textoNoDisponible((e as ErrorApi).message) : null)
          setError(no ? null : (e as Error).message)
        })
        .finally(() => vivo && setCalculando(false))
    }, 250)
    return () => { vivo = false; window.clearTimeout(t) }
  }, [p, motor, clave])
  return { est, calculando, error, noDisponible }
}
