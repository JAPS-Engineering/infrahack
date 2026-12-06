/* Mapa del expediente (DESIGN.md 12.2): SVG por capas en metros reales, cámara animada, rótulos con las cifras de R.
   Enfocable: + y - zoom, 0 encuadra, flechas desplazan 10 %, Esc vuelve al encuadre del proyecto. */
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { GeometriaArgos } from '../../api/tiposArgos'
import type { MarcaMapa, VersionMapa } from '../../dominio/iteracion'
import { useMovimientoReducido } from '../../movimiento/useMovimientoReducido'
import { ControlesGrafo } from '../grafo/ControlesGrafo'
import { Camino10 } from './Camino10'
import { CaminosQueFallan, CapasBase } from './CapasBase'
import type { CapaId } from './contenido'
import { EscalaMapa } from './EscalaMapa'
import { ajustarCaja, type Caja, type Derivada } from './geometria'
import { MarcasMapa } from './MarcasMapa'
import { RotulosMapa, type OpcionesRotulos } from './RotulosMapa'
import { SeleccionMapa } from './SeleccionMapa'
import { useCajaAnimada } from './useCajaAnimada'
import { useTamano } from './useTamano'
import estilos from './MapaArgos.module.css'

export interface PropsMapa {
  G: GeometriaArgos
  D: Derivada
  version: VersionMapa
  capas: Set<CapaId>
  caja: Caja
  desplazar?: [number, number]
  /** Píxeles que tapan los controles arriba (pestañas y versión) y el cajetín abajo: en la mesa angosta el encuadre se
      ajusta al alto libre entre ambos y se corre según el alto del cajetín. */
  reservaArriba?: number
  reservaAbajo?: number
  seleccion: string[] | null
  rotulos: OpcionesRotulos
  fallan: boolean
  caucesTenue?: boolean
  mezcla?: number
  marcas?: MarcaMapa[]
  t?: number
  msCamara?: number
  etiqueta: string
  controles?: boolean
  alEscape?: () => void
  children?: ReactNode
}

/** Ancho de mesa bajo el cual el cajetín se compacta y la escala sube sobre el zoom (igual que el @container de los CSS). */
const MESA_ANGOSTA = 700

const PASO: Record<string, [number, number]> = { ArrowRight: [0.1, 0], ArrowLeft: [-0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }

export function MapaArgos(p: PropsMapa) {
  const lienzo = useRef<HTMLDivElement>(null)
  const { w, h } = useTamano(lienzo)
  const reducido = useMovimientoReducido()
  const id = useId().replace(/:/g, '')
  const ids = useMemo(() => ({ bosque: `${id}-b`, franja: `${id}-f` }), [id])
  const [zoom, setZoom] = useState({ f: 1, dx: 0, dy: 0 })
  // en la mesa ancha (1440) el encuadre es el de la lámina; las reservas solo corren el mapa en la mesa angosta
  const angosta = w > 0 && w <= MESA_ANGOSTA
  const arriba = angosta ? p.reservaArriba ?? 0 : 0, abajo = angosta ? p.reservaAbajo ?? 0 : 0
  const base = useMemo((): Caja | null => {
    if (!w || !h) return null
    const libre = Math.max(h - arriba - abajo, h * 0.5)
    const sobra = h - libre, alto = arriba + abajo
    const sobre = alto ? (sobra * arriba) / alto : 0 // px sobre la zona libre
    const [x, y, bw, bh] = ajustarCaja(p.caja, w / libre, p.desplazar)
    const m = bh / libre // metros por px
    return [x, y - sobre * m, bw, h * m]
  }, [p.caja, p.desplazar, w, h, arriba, abajo])
  useEffect(() => { setZoom({ f: 1, dx: 0, dy: 0 }) }, [base])
  const objetivo = useMemo((): Caja | null => {
    if (!base) return null
    const [x, y, bw, bh] = base, nw = bw / zoom.f, nh = bh / zoom.f
    return [x + (bw - nw) / 2 + nw * zoom.dx, y + (bh - nh) / 2 + nh * zoom.dy, nw, nh]
  }, [base, zoom])
  const vb = useCajaAnimada(objetivo, p.msCamara ?? 600, reducido)
  const k = vb && w ? w / vb[2] : 1
  const sel = p.seleccion ?? []
  const atenuar = sel.length > 0
  const camino10Sel = sel.some((o) => o.startsWith('camino:adenda-10'))

  const teclas = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = PASO[e.key]
    if (d) { e.preventDefault(); setZoom((z) => ({ ...z, dx: z.dx + d[0], dy: z.dy + d[1] })) }
    else if (e.key === '+' || e.key === '=') setZoom((z) => ({ ...z, f: Math.min(z.f * 1.3, 12) }))
    else if (e.key === '-') setZoom((z) => ({ ...z, f: Math.max(z.f / 1.3, 0.25) }))
    else if (e.key === '0') setZoom({ f: 1, dx: 0, dy: 0 })
    else if (e.key === 'Escape') { setZoom({ f: 1, dx: 0, dy: 0 }); p.alEscape?.() }
  }

  return (
    <div className={estilos.mapa}>
      <div ref={lienzo} className={estilos.lienzo} tabIndex={0} role="application" aria-label={p.etiqueta}
        aria-describedby={`${id}-ayuda`} onKeyDown={teclas}>
        {vb && (
          <svg viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs>
              <pattern id={`${id}-b`} width={7 / k} height={7 / k} patternUnits="userSpaceOnUse">
                <rect width={7 / k} height={7 / k} fill="var(--m-bosque-fondo)" />
                <circle cx={3.5 / k} cy={3.5 / k} r={1.35 / k} fill="var(--m-bosque)" />
              </pattern>
              <pattern id={`${id}-f`} width={7 / k} height={7 / k} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width={7 / k} height={7 / k} fill="var(--m-franja-fondo)" />
                <line x1={0} y1={0} x2={0} y2={7 / k} stroke="var(--m-franja)" strokeWidth={1.1 / k} />
              </pattern>
            </defs>
            <rect x={vb[0] - 4000} y={vb[1] - 4000} width={vb[2] + 8000} height={vb[3] + 8000} fill="var(--m-fondo)" />
            <g key={p.version} className={estilos.version} opacity={atenuar ? 0.55 : 1}>
              <CapasBase G={p.G} v={p.version} capas={p.capas} ids={ids} fallan={p.fallan} caucesTenue={p.caucesTenue} />
              {!camino10Sel && p.capas.has('caminos') && <Camino10 G={p.G} D={p.D} v={p.version} k={k} casco={false} mezcla={p.mezcla ?? 1} />}
            </g>
            {p.version === 0 && p.fallan && p.capas.has('caminos') && <CaminosQueFallan G={p.G} />}
            {atenuar && <SeleccionMapa G={p.G} v={p.version} objetos={sel} fallan={p.fallan} />}
            {camino10Sel && <Camino10 G={p.G} D={p.D} v={p.version} k={k} casco mezcla={p.mezcla ?? 1} />}
            <RotulosMapa G={p.G} D={p.D} v={p.version} k={k} {...p.rotulos} />
            {p.marcas && <MarcasMapa G={p.G} k={k} marcas={p.marcas} t={p.t ?? 0} reducido={reducido} />}
          </svg>
        )}
      </div>
      <p id={`${id}-ayuda`} className="sr">Más y menos hacen zoom, cero encuadra todo, las flechas desplazan el encuadre y Esc vuelve al encuadre del proyecto. Las cifras del mapa también están escritas en el cajetín y en las fichas.</p>
      {p.controles && (
        <>
          <EscalaMapa k={k} maxPx={angosta ? 60 : 110} />
          <ControlesGrafo alAcercar={() => setZoom((z) => ({ ...z, f: Math.min(z.f * 1.3, 12) }))}
            alAlejar={() => setZoom((z) => ({ ...z, f: Math.max(z.f / 1.3, 0.25) }))} alEncuadrar={() => setZoom({ f: 1, dx: 0, dy: 0 })}
            etiqueta="Controles del mapa" textoEncuadrar="Encuadrar todo el proyecto" />
        </>
      )}
      {p.children}
    </div>
  )
}
