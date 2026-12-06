import { useRef } from 'react'
import type { Organismo } from '../../api/tipos'
import { Boton } from '../../ui'
import { FilaOrganismo } from './FilaOrganismo'
import estilos from './HojaOrganismos.module.css'

interface Props { organismos: Organismo[]; marcados: Set<string>; alCambiar: (entidad: string, si: boolean) => void }

/** Hoja sobre la mesa: "Quién revisa este EIA", sugeridos y no sugeridos. */
export function HojaOrganismos({ organismos, marcados, alCambiar }: Props) {
  const otros = useRef<HTMLHeadingElement>(null)
  const sugeridos = organismos.filter((o) => o.sugerido)
  const resto = organismos.filter((o) => !o.sugerido)
  return (
    <section className={estilos.hoja} aria-labelledby="t-quien">
      <header className={estilos.cabeza}>
        <p className={estilos.paso}>Paso 3</p>
        <h1 id="t-quien" className={estilos.titulo}>Quién revisa este EIA</h1>
        <div className={estilos.fila}>
          <p>Cada organismo marcado es un agente que lee el EIA con lo que ese organismo suele pedir.</p>
          <Boton onClick={() => { otros.current?.scrollIntoView({ block: 'start' }); otros.current?.focus() }}>Agregar organismo</Boton>
        </div>
      </header>
      <div className={estilos.cuerpo}>
        <h2 className={estilos.grupo}>Sugeridos, {sugeridos.length}</h2>
        <ul className={estilos.lista}>
          {sugeridos.map((o, i) => <FilaOrganismo key={o.entidad} o={o} marcado={marcados.has(o.entidad)} alCambiar={alCambiar} abiertos={i < 2} />)}
        </ul>
        <h2 ref={otros} tabIndex={-1} className={estilos.grupo}>No sugeridos, {resto.length}</h2>
        <p className={estilos.nota}>Puntaje bajo 0,30 o fuera de los 12 primeros. Márcalos si quieres que también revisen.</p>
        <ul className={estilos.lista}>
          {resto.map((o) => <FilaOrganismo key={o.entidad} o={o} marcado={marcados.has(o.entidad)} alCambiar={alCambiar} />)}
        </ul>
      </div>
    </section>
  )
}
