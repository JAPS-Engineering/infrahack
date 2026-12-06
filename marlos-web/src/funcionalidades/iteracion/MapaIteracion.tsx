import { useMemo } from 'react'
import type { GeometriaArgos } from '../../api/tiposArgos'
import type { EstadoIteracion } from '../../dominio/iteracion'
import { clases } from '../../ui'
import { TODAS_LAS_CAPAS } from '../mapa/contenido'
import { cajaDeObjetos, type Derivada } from '../mapa/geometria'
import { MapaArgos } from '../mapa/MapaArgos'
import { cifra } from '../mapa/redaccion'
import { EscalaIteracion } from './EscalaIteracion'
import { useMezcla } from './useMezcla'
import estilos from './PantallaIteracion.module.css'

const TITULO = ['EIA, jun. 2024', 'EIA, jun. 2024', 'Adenda 1, mar. 2025', 'Adenda 1, mar. 2025', 'Adenda 2, simulada', 'RCA, simulada']
const DESPLAZAR: [number, number] = [0, 0.06]
const DESPLAZAR_MOVIL: [number, number] = [0, 0.08]

interface Props { G: GeometriaArgos; D: Derivada; s: EstadoIteracion; animar: boolean; velocidad: number; movil: boolean }

/** Mapa de la iteración: la versión que toca a la etapa, encuadrado en el objeto del último evento, con su cifra viva y
    la escala gráfica de 100 m. */
export function MapaIteracion({ G, D, s, animar, velocidad, movil }: Props) {
  const mezcla = useMezcla(s.aplicado, animar, 1300 / velocidad)
  const c10Abierta = Object.values(s.observaciones).some((o) => o.objetivos.includes('camino:adenda-10') && o.resueltaEn == null)
  const caja = useMemo(() => {
    if (s.rca) return D.cajas.amplia
    if (s.version === 2) return D.cajas.tramo
    return (s.encuadre.length && cajaDeObjetos(s.encuadre, G, D)) || (s.version === 1 ? D.cajas.camino10 : D.cajas.amplia)
  }, [s.rca, s.version, s.encuadre, G, D])
  const seleccion = useMemo(() => (s.version === 2 ? ['camino:adenda-10-rev'] : s.version === 1 && s.encuadre.includes('camino:adenda-10') ? ['camino:adenda-10'] : null), [s.version, s.encuadre])
  const cotas = s.version === 0 ? s.marcas.length > 0 : s.version === 1 ? c10Abierta : s.aplicado && mezcla >= 1
  const { R } = G
  const chip = s.rca ? { texto: 'RCA favorable con condiciones (simulada)', cifra: null, bien: true }
    : s.version === 2 && s.aplicado ? { cifra: `${cifra(R.best.d, 1)} m`, texto: 'de 30 exigidos', bien: R.best.d >= 30 }
      : s.version === 1 && c10Abierta ? { cifra: `${cifra(R.d_ad_eia, 1)} m`, texto: 'de 30 exigidos', bien: false }
        : s.version === 0 && s.marcas.length ? { cifra: `${cifra(R.eia_min_d, 1)} m`, texto: 'de 30 exigidos', bien: false } : null
  return (
    <MapaArgos G={G} D={D} version={s.version} capas={TODAS_LAS_CAPAS} caja={caja} desplazar={movil ? DESPLAZAR_MOVIL : DESPLAZAR}
      seleccion={seleccion} rotulos={{ cotas: cotas && !s.rca, nombres: !s.rca, compacto: true, minimo: movil }} fallan={s.version === 0 && s.marcas.length > 0}
      caucesTenue={!s.cauces} mezcla={mezcla} marcas={s.marcas} t={s.t} msCamara={Math.max(300, 600 / velocidad)}
      etiqueta={`Mapa de la iteración, ${TITULO[s.etapa]}`}>
      <div className={estilos.cab}>
        <span className={estilos.titulo}><b>Mapa</b>{TITULO[s.etapa]}</span>
        {chip && <span className={clases(estilos.chip, chip.bien ? estilos.chipBien : estilos.chipMal)} role="status">{chip.cifra && <b>{chip.cifra}</b>}{chip.texto}</span>}
      </div>
      <EscalaIteracion />
    </MapaArgos>
  )
}
