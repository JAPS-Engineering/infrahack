/* Rótulos y cotas del mapa por versión (DESIGN.md 12.2): textos en píxeles fijos con halo del color del papel, cifras
   desde R de Argos. Bermellón si no cumple, verde de verificada si cumple. */
import { useMemo, type ReactNode } from 'react'
import type { GeometriaArgos, Punto } from '../../api/tiposArgos'
import type { VersionMapa } from '../../dominio/iteracion'
import { EXPEDIENTE_PENCO } from './contenido'
import type { Derivada } from './geometria'
import { cifra } from './redaccion'

const NE = { vectorEffect: 'non-scaling-stroke' } as const

export interface OpcionesRotulos { cotas: boolean; nombres: boolean; compacto?: boolean; minimo?: boolean }

interface Props extends OpcionesRotulos { G: GeometriaArgos; D: Derivada; v: VersionMapa; k: number }

/** Caja de un rótulo en metros: [x0, y0, x1, y1]. */
type CajaM = [number, number, number, number]
type Segmento = [Punto, Punto]

/** Ancho aproximado de un texto en px (fuente de interfaz; un poco holgado para no quedar corto). */
const anchoTexto = (texto: string, tam: number, peso: number) => texto.length * tam * (peso >= 700 ? 0.6 : 0.56)

const cortan = (a: CajaM, b: CajaM) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]

function tocaSegmento(c: CajaM, [p, q]: Segmento): boolean {
  const pasos = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.max(1e-6, Math.min(c[2] - c[0], c[3] - c[1]) / 2)))
  for (let i = 0; i <= pasos; i++) {
    const x = p[0] + ((q[0] - p[0]) * i) / pasos, y = p[1] + ((q[1] - p[1]) * i) / pasos
    if (x >= c[0] && x <= c[2] && y >= c[1] && y <= c[3]) return true
  }
  return false
}

/** Bordes de los caminos del EIA cerca de los rótulos: obstáculos para que una cota nunca quede sobre un trazo (12.2). */
function bordesCerca(G: GeometriaArgos, centros: Punto[], radio: number): Segmento[] {
  const cerca = (p: Punto) => centros.some((c) => Math.hypot(p[0] - c[0], p[1] - c[1]) < radio)
  const out: Segmento[] = []
  for (const poly of G.L.roads_eia) for (const anillo of poly) for (let i = 1; i < anillo.length; i++) {
    const a = anillo[i - 1]!, b = anillo[i]!
    if (cerca(a) || cerca(b)) out.push([a, b])
  }
  return out
}

export function RotulosMapa({ G, D, v, k, cotas, nombres, compacto, minimo }: Props) {
  const { L, R } = G
  const bordes = useMemo(() => bordesCerca(G, [L.eia_min_pt[0]!, ...L.fates.map((f) => f.lab)], 260), [G, L])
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
    const cifraMin = `${cifra(R.eia_min_d, 1)} m`
    const nota = `caminos ${eliminados.slice(0, -1).join(', ')} y ${eliminados.at(-1)} a ${EXPEDIENTE_PENCO.rodalEia}`
    // caja en metros de un rótulo puesto en p + (dx, dy) px; halo de 4 px alrededor
    const caja = (p: Punto, dx: number, dy: number, texto: string, tam: number, peso: number, fin = false): CajaM => {
      const w = anchoTexto(texto, tam, peso), x0 = p[0] + px(fin ? dx - w : dx), y0 = p[1] + px(dy - tam * 0.82)
      return [x0 - px(4), y0 - px(4), x0 + px(w + 4), y0 + px(tam * 1.05 + 4)]
    }
    const libre = (c: CajaM, otras: CajaM[], trazos = true) => !otras.some((o) => cortan(c, o)) && (!trazos || !bordes.some((s) => tocaSegmento(c, s)))
    // la cota mínima (cifra y nota en dos líneas): primer lugar alrededor del punto que no pisa un trazo
    const lugares: { dx: number; dy: number; fin: boolean }[] = [
      { dx: 10, dy: -8, fin: false }, { dx: -10, dy: -8, fin: true }, { dx: 10, dy: -30, fin: false }, { dx: -10, dy: -30, fin: true },
      { dx: 10, dy: 22, fin: false }, { dx: -10, dy: 22, fin: true }, { dx: 14, dy: -52, fin: false }, { dx: -14, dy: -52, fin: true },
    ]
    const cajasCota = (l: (typeof lugares)[number]) => [caja(q, l.dx, l.dy, cifraMin, 15, 700, l.fin), caja(q, l.dx, l.dy + 16, nota, 12, 500, l.fin)]
    const lugar = lugares.find((l) => cajasCota(l).every((c) => libre(c, []))) ?? lugares[0]!
    const puestas: CajaM[] = cotas ? cajasCota(lugar) : []
    const cotaA = cotas && a ? { texto: `${cifra(a.d, 1)} m a ${EXPEDIENTE_PENCO.rodalEia}`, c: caja(a.lab, 8, 8, `${cifra(a.d, 1)} m a ${EXPEDIENTE_PENCO.rodalEia}`, 12.5, 700) } : null
    if (cotaA) puestas.push(cotaA.c)
    // nombres de camino: arriba a la derecha si cabe; si no, el primer lugar que no pisa otro rótulo
    const opciones: { dx: number; dy: number; fin: boolean }[] = [
      { dx: 8, dy: -8, fin: false }, { dx: -8, dy: -8, fin: true }, { dx: 8, dy: 20, fin: false }, { dx: -8, dy: 20, fin: true }, { dx: 8, dy: -26, fin: false },
    ]
    const nombresPuestos = nombres ? L.fates.map((f) => {
      const texto = `Camino ${f.letter}`
      const o = opciones.find((x) => libre(caja(f.lab, x.dx, x.dy, texto, 12.5, 700, x.fin), puestas, false)) ?? opciones[0]!
      puestas.push(caja(f.lab, o.dx, o.dy, texto, 12.5, 700, o.fin))
      return { f, texto, o }
    }) : []
    return (
      <g aria-hidden="true">
        {cotas && <circle cx={q[0]} cy={q[1]} r={px(5)} fill="none" stroke="var(--hallazgo)" strokeWidth={2.2} {...NE} />}
        {cotas && t(q, lugar.dx, lugar.dy, cifraMin, { tam: 15, peso: 700, color: 'var(--hallazgo)', fin: lugar.fin })}
        {cotas && t(q, lugar.dx, lugar.dy + 16, nota, { peso: 500, color: 'var(--tinta-2)', fin: lugar.fin })}
        {nombresPuestos.map(({ f, texto, o }) => <g key={f.letter}>{t(f.lab, o.dx, o.dy, texto, { tam: 12.5, peso: 700, fin: o.fin })}</g>)}
        {cotaA && a && t(a.lab, 8, 8, cotaA.texto, { tam: 12.5, peso: 700, color: 'var(--hallazgo)' })}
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
