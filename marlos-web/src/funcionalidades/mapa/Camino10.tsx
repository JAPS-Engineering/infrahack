/* Camino 10 de la Adenda 1 y su tramo propuesto (DESIGN.md 12.2): contorno hueco para la obra proyectada, eje anterior
   punteado debajo, vértices movidos con aro vacío en la posición antigua y punto lleno en la nueva. */
import type { GeometriaArgos } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import { interpolarEje, ruta, type Derivada } from './geometria'

const NE = { vectorEffect: 'non-scaling-stroke' } as const
const RED = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

interface Props { G: GeometriaArgos; D: Derivada; v: VersionMapa; k: number; casco: boolean; mezcla: number }

export function Camino10({ G, D, v, k, casco, mezcla }: Props) {
  if (v === 0) return null
  const { L, R } = G
  const ancho = 2 * R.hw
  const px = (n: number) => n / k
  if (v === 1) {
    return (
      <g>
        {casco && <path d={ruta(L.axis0)} {...RED} stroke="var(--superficie)" strokeWidth={ancho + px(7)} />}
        <path d={ruta(L.axis0)} {...RED} stroke="var(--m-camino)" strokeWidth={ancho} />
      </g>
    )
  }
  const eje = mezcla >= 1 ? L.axis_best : interpolarEje(L.axis0, L.axis_best, mezcla)
  const tramo = eje.slice(D.i0, D.i1 + 1)
  return (
    <g>
      {casco && <path d={ruta(eje)} {...RED} stroke="var(--superficie)" strokeWidth={ancho + px(7)} />}
      <path d={ruta(eje.slice(0, D.i0 + 1))} {...RED} stroke="var(--m-camino)" strokeWidth={ancho} />
      <path d={ruta(eje.slice(D.i1))} {...RED} stroke="var(--m-camino)" strokeWidth={ancho} />
      <path d={ruta(D.tramo0)} fill="none" stroke="var(--tinta-3)" strokeWidth={1.4} strokeDasharray="6 4" {...NE} />
      <path d={ruta(tramo)} fill="none" stroke="var(--m-propuesta)" strokeWidth={ancho} strokeLinejoin="round" />
      <path d={ruta(tramo)} fill="none" stroke="var(--m-propuesta-interior)" strokeWidth={Math.max(ancho - px(5), ancho * 0.4)} strokeLinejoin="round" />
      <path d={ruta(tramo)} fill="none" stroke="var(--m-propuesta)" strokeWidth={1.2} strokeDasharray="2 4" strokeLinecap="round" {...NE} />
      {mezcla >= 1 && [1, 2].map((j) => {
        const a = L.ctrl_pts[j]!, b = L.ctrl_best[j]!
        return (
          <g key={j}>
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="var(--tinta-2)" strokeWidth={1.3} {...NE} />
            <circle cx={a[0]} cy={a[1]} r={px(3.2)} fill="var(--m-fondo)" stroke="var(--tinta-2)" strokeWidth={1.3} {...NE} />
            <circle cx={b[0]} cy={b[1]} r={px(3.6)} fill="var(--m-propuesta)" />
          </g>
        )
      })}
    </g>
  )
}
