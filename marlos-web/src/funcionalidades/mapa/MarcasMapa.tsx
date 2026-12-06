/* Marcas de observación sobre el mapa durante la iteración (DESIGN.md 12.5): abierta, punto bermellón con anillo;
   resuelta, visto en verde de verificada. La que llega destella (anillo y dos aros) en tiempo de la animación; con
   movimiento reducido, anillo fijo 2 s. */
import type { GeometriaArgos, Punto } from '../../api/tiposArgos'
import type { MarcaMapa } from '../../dominio/iteracion'

const DESTELLO = 0.9
const FIJO = 2

function puntos(m: MarcaMapa, G: GeometriaArgos): { p: Punto; cuadro: boolean }[] {
  const { L } = G
  const st = (i: number) => L.streams[i % L.streams.length]!.pts
  const out: { p: Punto; cuadro: boolean }[] = []
  const objs = m.objs.flatMap((o): Punto[] => {
    const letra = o.match(/^camino:([A-D])$/)?.[1]
    if (letra) { const f = L.fates.find((x) => x.letter === letra); return f ? [f.lab] : [] }
    if (/^(rodal:C159|rodal:C156|camino:adenda-10(-rev)?)$/.test(o)) return [L.ad_eia_pt[1]!]
    if (o === 'rodal:C290') return [L.eia_min_pt[0]!]
    return []
  })
  for (const p of objs) if (!out.some((x) => x.p === p)) out.push({ p, cuadro: false })
  for (const i of m.cauces) out.push({ p: st(i)[Math.floor(st(i).length * 0.5)]!, cuadro: false })
  for (const i of m.boc) out.push({ p: st(i)[Math.floor(st(i).length * 0.72)]!, cuadro: true })
  return out
}

interface Props { G: GeometriaArgos; k: number; marcas: MarcaMapa[]; t: number; reducido: boolean }

export function MarcasMapa({ G, k, marcas, t, reducido }: Props) {
  const px = (n: number) => n / k
  return (
    <g aria-hidden="true">
      {marcas.flatMap((m) => puntos(m, G).map(({ p, cuadro }, i) => {
        const resuelta = m.resueltaEn != null && m.resueltaEn <= t
        const edad = t - m.desde
        const s = Math.min(Math.max(edad / DESTELLO, 0), 1)
        return (
          <g key={`${m.id}-${i}`} transform={`translate(${p[0]} ${p[1]})`}>
            {resuelta ? (
              <>
                <path d={`M${px(-5)} 0l${px(3.6)} ${px(4)}l${px(6.4)} ${px(-8)}`} fill="none" stroke="var(--superficie)" strokeWidth={px(5)} strokeLinecap="round" strokeLinejoin="round" />
                <path d={`M${px(-5)} 0l${px(3.6)} ${px(4)}l${px(6.4)} ${px(-8)}`} fill="none" stroke="var(--verificada)" strokeWidth={px(2.4)} strokeLinecap="round" strokeLinejoin="round" />
              </>
            ) : (
              <>
                {!reducido && edad >= 0 && edad < DESTELLO && [13, 22].map((r, j) => (
                  <circle key={r} r={px(4.5 + r * (0.4 + 0.6 * s))} fill="none" stroke="var(--hallazgo)" strokeWidth={px(1.4)} opacity={(1 - s) * (j ? 0.35 : 0.6)} />
                ))}
                {reducido && edad >= 0 && edad < FIJO && <circle r={px(10)} fill="none" stroke="var(--hallazgo)" strokeWidth={px(3)} />}
                {cuadro ? <rect x={px(-4.5)} y={px(-4.5)} width={px(9)} height={px(9)} fill="var(--hallazgo)" stroke="var(--superficie)" strokeWidth={px(2)} />
                  : <><circle r={px(9)} fill="var(--hallazgo)" fillOpacity={0.15} stroke="var(--hallazgo)" strokeWidth={px(1)} />
                    <circle r={px(4.5)} fill="var(--hallazgo)" stroke="var(--superficie)" strokeWidth={px(2)} /></>}
              </>
            )}
          </g>
        )
      }))}
    </g>
  )
}
