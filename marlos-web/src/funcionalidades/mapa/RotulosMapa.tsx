/* Rótulos y cotas del mapa por versión (DESIGN.md 12.2): textos en píxeles fijos con halo del color del papel, cifras
   desde R de Argos. Bermellón si no cumple, verde de verificada si cumple. */
import type { ReactNode } from 'react'
import type { GeometriaArgos, Punto } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import { EXPEDIENTE_PENCO } from './contenido'
import type { Derivada } from './geometria'
import { cifra } from './redaccion'

const NE = { vectorEffect: 'non-scaling-stroke' } as const

export interface OpcionesRotulos { cotas: boolean; nombres: boolean; compacto?: boolean; minimo?: boolean }

interface Props extends OpcionesRotulos { G: GeometriaArgos; D: Derivada; v: VersionMapa; k: number }

export function RotulosMapa({ G, D, v, k, cotas, nombres, compacto, minimo }: Props) {
  const { L, R } = G
  const px = (n: number) => n / k
  const t = (p: Punto, dx: number, dy: number, texto: string, o: { tam?: number; peso?: number; color?: string; fin?: boolean } = {}): ReactNode => (
    <text x={p[0] + px(dx)} y={p[1] + px(dy)} fontSize={px(o.tam ?? 12)} fontWeight={o.peso ?? 600} fill={o.color ?? 'var(--tinta)'}
      textAnchor={o.fin ? 'end' : 'start'} stroke="var(--m-fondo)" strokeWidth={px(4)} strokeLinejoin="round" paintOrder="stroke">{texto}</text>
  )
  const cota = (a: Punto, b: Punto, color: string) => (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={2.2} {...NE} />
      <circle cx={a[0]} cy={a[1]} r={px(3.2)} fill={color} /><circle cx={b[0]} cy={b[1]} r={px(3.2)} fill={color} />
    </g>
  )
  if (v === 0) {
    const q = L.eia_min_pt[0]!, a = L.fates[0]
    const eliminados = L.fates.filter((f) => f.kind !== 'alejado').map((f) => f.letter)
    return (
      <g aria-hidden="true">
        {cotas && <circle cx={q[0]} cy={q[1]} r={px(5)} fill="none" stroke="var(--hallazgo)" strokeWidth={2.2} {...NE} />}
        {cotas && t(q, 10, -8, `${cifra(R.eia_min_d, 1)} m`, { tam: 15, peso: 700, color: 'var(--hallazgo)' })}
        {cotas && t(q, 10, 8, `caminos ${eliminados.slice(0, -1).join(', ')} y ${eliminados.at(-1)} a ${EXPEDIENTE_PENCO.rodalEia}`, { peso: 500, color: 'var(--tinta-2)' })}
        {nombres && L.fates.map((f) => <g key={f.letter}>{t(f.lab, 8, -8, `Camino ${f.letter}`, { tam: 12.5, peso: 700 })}</g>)}
        {cotas && a && t(a.lab, 8, 8, `${cifra(a.d, 1)} m a ${EXPEDIENTE_PENCO.rodalEia}`, { tam: 12.5, peso: 700, color: 'var(--hallazgo)' })}
      </g>
    )
  }
  if (v === 1) {
    const [a, b] = L.ad_eia_pt as [Punto, Punto]
    const c = L.axis0[compacto ? 160 : 150]!
    return (
      <g aria-hidden="true">
        {cotas && cota(a, b, 'var(--hallazgo)')}
        {cotas && t(b, 12, -2, `${cifra(R.d_ad_eia, 1)} m`, { tam: compacto ? 15 : 17, peso: 700, color: 'var(--hallazgo)' })}
        {cotas && t(b, 12, 14, `al rodal ${R.rodal_eia} del EIA; exige 30 m`, { color: 'var(--tinta-2)' })}
        {nombres && t(c, -14, -20, 'Camino 10, Adenda 1', { tam: 12.5, peso: 700, fin: true })}
        {nombres && !compacto && t(b, 44, 76, `${R.rodal_eia}: ${cifra(R.ha_eia)} ha en el EIA`, { color: 'var(--m-bosque)' })}
        {nombres && !compacto && t(b, 44, 92, `redibujado a ${cifra(R.ha_ad)} ha (${R.rodal_ad})`, { color: 'var(--m-bosque)' })}
      </g>
    )
  }
  const [p0, p1] = D.cotaPropuesta
  const m = L.ctrl_best[1]!
  const mueve = Math.max(...R.best.y)
  const tr = D.tramo1[Math.floor(D.tramo1.length * 0.85)]!
  return (
    <g aria-hidden="true">
      {cotas && cota(p0, p1, 'var(--verificada)')}
      {cotas && t(p1, 12, -2, `${cifra(R.best.d, 1)} m`, { tam: compacto ? 15 : 17, peso: 700, color: 'var(--verificada)' })}
      {cotas && t(p1, 12, 14, 'cumple 30 m contra B*', { color: 'var(--tinta-2)' })}
      {nombres && t(m, -26, -22, `mueve ${cifra(mueve, 1)} m`, { tam: 12.5, peso: 700, fin: true })}
      {nombres && !minimo && t(tr, 24, 14, `tramo de ${cifra(R.tramo, 0)} m`, { color: 'var(--tinta-2)' })}
    </g>
  )
}
