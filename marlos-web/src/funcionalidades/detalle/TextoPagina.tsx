import { useEffect, useRef } from 'react'
import { enParrafos, ubicarCita } from '../../dominio/citas'
import estilos from './TextoPagina.module.css'

interface Props { texto: string; cita: string | null; alUbicar: (encontrada: boolean) => void }

/** Texto de la página en párrafos, con la cita marcada con <mark> y enfocada al abrir. */
export function TextoPagina({ texto, cita, alUbicar }: Props) {
  const parrafos = enParrafos(texto)
  const unido = parrafos.join('\n\n')
  const rango = cita ? ubicarCita(unido, cita) : null
  const marca = useRef<HTMLElement>(null)
  useEffect(() => {
    alUbicar(!!rango)
    marca.current?.focus({ preventScroll: true })
    marca.current?.scrollIntoView({ block: 'center' })
  }, [unido, cita, rango?.[0], alUbicar]) // eslint-disable-line react-hooks/exhaustive-deps

  let pos = 0
  let primera = true
  return (
    <div className={estilos.texto}>
      {parrafos.map((p, i) => {
        const ini = pos, fin = pos + p.length
        pos = fin + 2
        const corto = p.length < 70 && !/[.;:]$/.test(p)
        if (!rango || rango[1] <= ini || rango[0] >= fin) return <p key={i} className={corto ? estilos.corto : undefined}>{p}</p>
        const a = Math.max(rango[0], ini) - ini, b = Math.min(rango[1], fin) - ini
        const ref = primera ? marca : undefined
        primera = false
        return (
          <p key={i}>{p.slice(0, a)}<mark ref={ref} tabIndex={-1} className={estilos.marca}>{p.slice(a, b)}</mark>{p.slice(b)}</p>
        )
      })}
      {!parrafos.length && <p className={estilos.vacia}>Esta página no tiene capa de texto.</p>}
    </div>
  )
}
