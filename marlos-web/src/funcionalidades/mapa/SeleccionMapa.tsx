/* Objetos del hallazgo elegido (DESIGN.md 12.2, Selección): suben sobre lo atenuado con un casco `superficie` de 7 px.
   La selección nunca usa el azul de foco: ese es del teclado. */
import type { GeometriaArgos } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import { poligonoEn, rutaPoligono } from './geometria'

const NE = { vectorEffect: 'non-scaling-stroke' } as const

interface Props { G: GeometriaArgos; v: VersionMapa; objetos: string[]; fallan: boolean }

export function SeleccionMapa({ G, v, objetos, fallan }: Props) {
  const { L } = G
  // si el hallazgo nombra un camino, el camino es el sujeto: el rodal queda como contexto (lámina 08)
  const conCamino = objetos.some((o) => o.startsWith('camino:'))
  const rodales = (conCamino ? [] : objetos).flatMap((o) => {
    if (o === 'rodal:C290') return [poligonoEn(L.eia_min_pt[0]!, L.bnp_eia)]
    if (o === 'rodal:C159') return [poligonoEn(L.ad_eia_pt[1]!, L.bnp_eia)]
    if (o === 'rodal:C156' && v > 0) return [poligonoEn(L.ad_eia_pt[1]!, L.bnp_ad)]
    return []
  }).filter((p) => p != null)
  const caminos = L.fates.filter((f) => objetos.includes(`camino:${f.letter}`))
  return (
    <g>
      {rodales.map((p, i) => (
        <g key={i}>
          <path d={rutaPoligono(p)} fill="none" stroke="var(--superficie)" strokeWidth={6} strokeLinejoin="round" {...NE} />
          <path d={rutaPoligono(p)} fill="none" stroke="var(--m-bosque)" strokeWidth={2} strokeLinejoin="round" {...NE} />
        </g>
      ))}
      {caminos.map((f) => {
        const malo = v === 0 && fallan
        return (
          <g key={f.letter}>
            <path d={rutaPoligono(f.eia)} fill="none" stroke="var(--superficie)" strokeWidth={7} strokeLinejoin="round" {...NE} />
            {v === 0 ? <path d={rutaPoligono(f.eia)} fill={malo ? 'var(--hallazgo)' : 'var(--m-camino)'} />
              : <path d={rutaPoligono(f.eia)} fill="none" stroke="var(--tinta-2)" strokeWidth={2} strokeDasharray="5 4" {...NE} />}
          </g>
        )
      })}
    </g>
  )
}
