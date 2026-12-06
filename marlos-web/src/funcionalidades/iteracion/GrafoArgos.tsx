import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useMovimientoReducido } from '../../movimiento/useMovimientoReducido'
import { alCambiarTema } from '../../ui/tema'
import { EscenaEvaluacion } from './EscenaEvaluacion'
import type { ModeloEvaluacion } from './modeloEvaluacion'
import estilos from './GrafoArgos.module.css'

interface Props { modelo: ModeloEvaluacion; animar: boolean; velocidad: number; escalaEtiquetas: number; etapa: string }

/** Grafo de la evaluación (force-graph, gramática de Marlos). Enfocable: + y - zoom, 0 encuadra. */
export function GrafoArgos({ modelo, animar, velocidad, escalaEtiquetas, etapa }: Props) {
  const lienzo = useRef<HTMLDivElement>(null)
  const reducido = useMovimientoReducido()
  const [escena, setEscena] = useState<EscenaEvaluacion | null>(null)

  useEffect(() => {
    const el = lienzo.current
    if (!el) return
    const e = new EscenaEvaluacion({ reducido, escalaEtiquetas, conflicto: escalaEtiquetas > 1 })
    e.montar(el)
    setEscena(e)
    const soltarTema = alCambiarTema(() => e.refrescarPaleta())
    const alOcultar = () => e.pausar(document.hidden)
    document.addEventListener('visibilitychange', alOcultar)
    return () => { soltarTema(); document.removeEventListener('visibilitychange', alOcultar); e.destruir(); setEscena(null) }
  }, [reducido, escalaEtiquetas])

  useEffect(() => { if (escena) escena.velocidad = velocidad }, [escena, velocidad])
  useEffect(() => { escena?.actualizar(modelo, animar) }, [escena, modelo, animar])

  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === '+' || e.key === '=') escena?.acercar(1.3)
    else if (e.key === '-') escena?.acercar(1 / 1.3)
    else if (e.key === '0' || e.key === 'Escape') escena?.soltarCamara()
  }

  return (
    <div ref={lienzo} className={estilos.lienzo} tabIndex={0} role="application" onKeyDown={teclas}
      aria-label={`Grafo de la evaluación en la etapa ${etapa}: ${modelo.nodos.length} nodos, ${modelo.aristas.length} relaciones. Más y menos hacen zoom, cero encuadra todo.`} />
  )
}
