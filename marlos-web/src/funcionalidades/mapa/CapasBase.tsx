/* Capas pesadas del mapa (DESIGN.md 12.2): se dibujan una vez por versión y capas encendidas, no por cuadro de cámara.
   Los trazos en píxeles usan non-scaling-stroke; las obras miden su ancho real en metros. */
import { memo } from 'react'
import type { GeometriaArgos } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import type { CapaId } from './contenido'
import { ruta, rutaPoligono } from './geometria'
import estilos from './MapaArgos.module.css'

const NE = { vectorEffect: 'non-scaling-stroke' } as const

interface Props {
  G: GeometriaArgos
  v: VersionMapa
  capas: Set<CapaId>
  ids: { bosque: string; franja: string }
  /** Caminos del EIA que fallan, en bermellón (van a la capa superior, nunca se atenúan). */
  fallan: boolean
  caucesTenue?: boolean
}

export const CapasBase = memo(function CapasBase({ G, v, capas, ids, fallan, caucesTenue }: Props) {
  const { L } = G
  const bstar = v === 0 ? L.bnp_eia : [...L.bnp_eia, ...L.bnp_ad]
  const ver = (c: CapaId) => (capas.has(c) ? 1 : 0)
  return (
    <>
      <g className={estilos.capa} opacity={ver('zonas')}>
        {L.ze_eia.map((z, i) => <path key={i} d={rutaPoligono(z)} fill="var(--m-zona)" stroke="var(--linea-fuerte)" strokeWidth={1} strokeDasharray="5 3" {...NE} />)}
      </g>
      <g className={estilos.capa} opacity={ver('franja')}>
        {bstar.map((p, i) => <path key={i} d={rutaPoligono(p)} fill={`url(#${ids.franja})`} stroke={`url(#${ids.franja})`} strokeWidth={60} strokeLinejoin="round" />)}
      </g>
      {v > 0 && (
        <g className={estilos.capa} opacity={ver('bosqueEia')}>
          {L.bnp_eia.map((p, i) => <path key={i} d={rutaPoligono(p)} fill="var(--m-bosque-eia)" stroke="var(--m-bosque)" strokeWidth={1.3} strokeDasharray="4 3" {...NE} />)}
        </g>
      )}
      <g className={estilos.capa} opacity={ver('bosque')}>
        {(v === 0 ? L.bnp_eia : L.bnp_ad).map((p, i) => <path key={i} d={rutaPoligono(p)} fill={`url(#${ids.bosque})`} stroke="var(--m-bosque)" strokeWidth={1.3} {...NE} />)}
      </g>
      <g className={estilos.capa} opacity={ver('cauces') * (caucesTenue ? 0.4 : 0.9)}>
        {L.streams.map((s, i) => <path key={i} d={ruta(s.pts)} fill="none" stroke="var(--m-cauce)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" {...NE} />)}
      </g>
      {v === 0 ? (
        <g className={estilos.capa} opacity={ver('caminos')}>
          {L.roads_eia.map((rd, i) => (fallan && L.roads_eia_bad.includes(L.roads_eia_ids[i]!)) ? null
            : <path key={i} d={rutaPoligono(rd)} fill="var(--m-camino)" />)}
        </g>
      ) : (
        <>
          <g className={estilos.capa} opacity={ver('reemplazados')}>
            {L.fates.map((f) => <path key={f.letter} d={rutaPoligono(f.eia)} fill="none" stroke="var(--tinta-3)" strokeWidth={1.2} strokeDasharray="5 4" {...NE} />)}
          </g>
          <g className={estilos.capa} opacity={ver('caminos')}>
            {L.axes_ad.map((a, i) => a.length > 2 && <path key={i} d={ruta(a)} fill="none" stroke="var(--m-camino)" strokeWidth={2 * G.R.hw} strokeLinecap="round" strokeLinejoin="round" />)}
          </g>
        </>
      )}
    </>
  )
})

/** Caminos del EIA que no cumplen, en bermellón: van sobre todo lo atenuado. */
export const CaminosQueFallan = memo(function CaminosQueFallan({ G }: { G: GeometriaArgos }) {
  const { L } = G
  return <g>{L.roads_eia.map((rd, i) => L.roads_eia_bad.includes(L.roads_eia_ids[i]!) && <path key={i} d={rutaPoligono(rd)} fill="var(--hallazgo)" />)}</g>
})
