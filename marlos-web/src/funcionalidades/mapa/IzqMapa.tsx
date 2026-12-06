import type { Proyecto } from '../../api/tipos'
import type { GeometriaArgos } from '../../api/tiposArgos'
import { Caratula, Rotulo, type CeldaCaratula } from '../../ui'
import { antetitulo, lugar, sector } from '../proyecto/caratula'
import { AYUDA_RONDAS, EXPEDIENTE_PENCO, FUENTE_CARTOGRAFIA } from './contenido'
import { CapasMapa } from './CapasMapa'
import type { VistaMapaEstado } from './useVistaMapa'
import estilos from './CapasMapa.module.css'

interface Props { proyecto: Proyecto; G: GeometriaArgos | null; mapa: VistaMapaEstado }

/** Columna izquierda del Mapa: carátula del expediente, capas (la leyenda) y de dónde sale la cartografía. */
export function IzqMapa({ proyecto, G, mapa }: Props) {
  const total = G?.R.eia_total_roads
  const celdas: CeldaCaratula[] = [
    { rotulo: 'Titular', valor: proyecto.titular || 'por confirmar', ancho: true },
    { rotulo: 'Región', valor: lugar(proyecto).replace(/^Región del /, '') },
    { rotulo: 'Sector', valor: sector(proyecto) },
    { rotulo: 'Rondas', valor: EXPEDIENTE_PENCO.rondas, cifra: true },
    { rotulo: 'Caminos EIA', valor: total ?? <i>midiendo</i>, cifra: total != null },
    { rotulo: 'Caminos a menos de 30 m del bosque en el EIA', valor: total ? `${EXPEDIENTE_PENCO.caminosCerca} de ${total}` : <i>midiendo</i>,
      cifra: total != null, tono: 'hallazgo', ancho: true },
  ]
  return (
    <>
      <Caratula antetitulo={antetitulo(proyecto)} titulo={proyecto.nombre} celdas={celdas} />
      <CapasMapa version={mapa.version} capas={mapa.capas} cargando={!G} alAlternar={mapa.alternarCapa} />
      <section className={estilos.bloque} aria-labelledby="t-fuente">
        <Rotulo id="t-fuente">De dónde sale</Rotulo>
        <p className={estilos.nota}>{FUENTE_CARTOGRAFIA}</p>
        <p className={estilos.nota}>{AYUDA_RONDAS}</p>
      </section>
    </>
  )
}
