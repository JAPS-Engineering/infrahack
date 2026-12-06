import type { GeometriaArgos } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import { clases } from '../../ui'
import { EXPEDIENTE_PENCO, HONESTIDAD, VERSIONES } from './contenido'
import { cifra } from './redaccion'
import estilos from './CajetinMapa.module.css'

type Fila = [string, string, 'mal' | 'bien' | null]

function filas(G: GeometriaArgos, v: VersionMapa): { rotulo: string; filas: Fila[] } {
  const { R, L } = G
  const a = L.fates.find((f) => f.letter === 'A')
  if (v === 0) return { rotulo: 'Caminos A a D', filas: [
    ['Caminos a menos de 30 m del bosque', `${EXPEDIENTE_PENCO.caminosCerca} de ${R.eia_total_roads}`, 'mal'],
    ['Distancia mínima al bosque', `${cifra(R.eia_min_d, 1)} m de 30`, 'mal'],
    [`Camino A frente a ${EXPEDIENTE_PENCO.rodalEia}`, `${cifra(a?.d ?? 0, 1)} m`, 'mal'],
    [`Rodal ${EXPEDIENTE_PENCO.rodalEia}`, `${cifra(R.ha_c290_eia)} ha`, null]] }
  if (v === 1) return { rotulo: 'Camino 10', filas: [
    ['Distancia al bosque de ambas versiones', `${cifra(R.d_ad_eia, 1)} m de 30`, 'mal'],
    ['Distancia solo contra la Adenda', `${cifra(R.d_ad_ad, 1)} m`, null],
    [`Rodal ${R.rodal_eia} redibujado`, `${cifra(R.ha_eia)} a ${cifra(R.ha_ad)} ha`, null],
    [`Camino A frente a ${EXPEDIENTE_PENCO.rodalEia}`, `${cifra(R.d_new_c290, 1)} m`, 'bien']] }
  return { rotulo: 'Tramo propuesto', filas: [
    ['Distancia al bosque de ambas versiones', `${cifra(R.best.d, 1)} m de 30`, R.best.d >= 30 ? 'bien' : 'mal'],
    ['Vértice que más se mueve', `${cifra(Math.max(...R.best.y), 1)} m`, null],
    ['Cruces nuevos con cauces', String(R.newc), null],
    ['Largo del tramo', `${cifra(R.tramo, 0)} m`, null]] }
}

/** Carátula del plano: cifras de la versión desde R de Argos y, al pie, el rótulo de honestidad. */
export function CajetinMapa({ G, v, medir }: { G: GeometriaArgos; v: VersionMapa; medir?: (el: HTMLElement | null) => void }) {
  const { rotulo, filas: f } = filas(G, v)
  const titulo = VERSIONES[v]!.titulo
  return (
    <section ref={medir} className={estilos.cajetin} aria-label={`Cifras de ${titulo}`}>
      <div className={estilos.cab}><span className={estilos.voz}>{titulo}</span><span className={estilos.rotulo}>{rotulo}</span></div>
      <dl>
        {f.map(([dt, dd, tono]) => <div key={dt}><dt>{dt}</dt><dd className={clases(tono && estilos[tono])}>{dd}</dd></div>)}
      </dl>
      <p className={estilos.pie}><b>{HONESTIDAD.rotulo}</b> <span className={estilos.largo}>{HONESTIDAD.largo}</span></p>
    </section>
  )
}
