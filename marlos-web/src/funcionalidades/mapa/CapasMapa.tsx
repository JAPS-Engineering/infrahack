import type { VersionMapa } from '../../dominio/iteracion'
import { Rotulo } from '../../ui'
import { CAPAS, type CapaId } from './contenido'
import { MuestraCapa } from './MuestraCapa'
import estilos from './CapasMapa.module.css'

interface Props { version: VersionMapa; capas: Set<CapaId>; cargando: boolean; alAlternar: (c: CapaId) => void }

/** La leyenda es la lista de capas: cada una con casilla, muestra del trazo y qué es. Las señales no tienen casilla. */
export function CapasMapa({ version, capas, cargando, alAlternar }: Props) {
  const disponibles = CAPAS.filter((c) => !c.vacia?.(version))
  const encendidas = disponibles.filter((c) => capas.has(c.id)).length
  return (
    <section className={estilos.bloque} aria-labelledby="t-capas">
      <Rotulo id="t-capas" extra={cargando ? 'cargando' : `${encendidas} de ${disponibles.length}`}>Capas del mapa</Rotulo>
      <ul className={estilos.capas}>
        {CAPAS.map((c) => {
          const vacia = !!c.vacia?.(version)
          const nombre = c.nombre(version)
          return (
            <li key={c.id}>
              <input type="checkbox" id={`capa-${c.id}`} checked={!vacia && capas.has(c.id)} disabled={vacia || cargando} onChange={() => alAlternar(c.id)} />
              <MuestraCapa capa={c.id} />
              <label htmlFor={`capa-${c.id}`}>{nombre}<small className={vacia ? estilos.vacia : undefined}>{vacia ? 'sin datos en esta versión' : c.detalle(version)}</small></label>
            </li>
          )
        })}
        <li><span /><MuestraCapa capa="choque" /><span>Distancia que no cumple<small>bermellón: problema</small></span></li>
        <li><span /><MuestraCapa capa="propuesta" /><span>Tramo propuesto<small>contorno: obra proyectada</small></span></li>
      </ul>
    </section>
  )
}
