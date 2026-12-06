import type { CSSProperties, KeyboardEvent } from 'react'
import type { IteracionArgos } from '../../api/tiposArgos'
import { etapaEn, finEtapa, inicioAnterior, inicioSiguiente, mmss } from '../../dominio/iteracion'
import { clases } from '../../ui'
import { Reproductor } from './Reproductor'
import type { Reloj } from './useReloj'
import estilos from './LineaTiempo.module.css'

/** Línea de tiempo (DESIGN.md 12.4 y 12.7): seis tramos proporcionales, cabezal, tiempo y slider de teclado. */
export function LineaTiempo({ it, reloj }: { it: IteracionArgos; reloj: Reloj }) {
  const { t } = reloj
  const actual = etapaEn(it, t)
  const total = mmss(it.total)
  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const accion: Record<string, () => void> = {
      ' ': reloj.alternar, ArrowRight: () => reloj.irA(inicioSiguiente(it, t)), ArrowLeft: () => reloj.irA(inicioAnterior(it, t)),
      Home: () => reloj.irA(0), End: () => reloj.irA(it.total),
      '1': () => reloj.setVelocidad(1), '2': () => reloj.setVelocidad(2), '4': () => reloj.setVelocidad(4),
    }
    const f = accion[e.key]
    if (f) { e.preventDefault(); f() }
  }
  return (
    <div className={estilos.linea}>
      <Reproductor reloj={reloj} />
      <div className={estilos.pista} role="slider" tabIndex={0} aria-label="Etapa de la evaluación" aria-valuemin={0} aria-valuemax={it.total}
        aria-valuenow={Math.round(t * 10) / 10} aria-valuetext={`${it.etapas[actual]}, ${mmss(t)} de ${total}`} onKeyDown={teclas}>
        <div className={estilos.etapas}>
          {it.etapas.map((nombre, i) => {
            const a = it.inicio_etapa[i] ?? 0, b = finEtapa(it, i)
            const estado = t >= b ? estilos.hecha : i === actual ? estilos.actual : undefined
            return (
              <button key={nombre} type="button" tabIndex={-1} className={clases(estilos.etapa, estado)} style={{ flex: `${b - a} 1 0` }}
                aria-label={`Ir a ${nombre}`} onClick={() => reloj.irA(a)}>
                <span className={estilos.tr}>{i === actual && t < b && <b style={{ width: `${(((t - a) / (b - a)) * 100).toFixed(1)}%` }} />}</span>
                <span className={estilos.nom}>{nombre}</span>
              </button>
            )
          })}
        </div>
        <span className={estilos.cabezal} style={{ '--pos': `${((t / it.total) * 100).toFixed(2)}%` } as CSSProperties} aria-hidden="true" />
      </div>
      <div className={estilos.lado}>
        <span className={estilos.tiempo}><b>{mmss(t)}</b> de {total}</span>
        <span className={estilos.ayuda}>Espacio pausa; flechas cambian de etapa</span>
      </div>
    </div>
  )
}
