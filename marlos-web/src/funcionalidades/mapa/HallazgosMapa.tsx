import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Boton, Gravedad, Muestra } from '../../ui'
import barra from '../revision/BarraProblemas.module.css'
import { HONESTIDAD } from './contenido'
import { FichaHallazgoMapa } from './FichaHallazgoMapa'
import { NOMBRE_VERSION, type HallazgoMapa } from './hallazgos'
import type { VistaMapaEstado } from './useVistaMapa'
import estilos from './HallazgosMapa.module.css'

type Filtro = { abiertos: boolean; servicio: string | null }
const SIN: Filtro = { abiertos: false, servicio: null }

interface Props { mapa: VistaMapaEstado; cargando: boolean; midiendo: boolean }

/** Barra derecha de la pestaña Mapa: cuenta, resumen, filtros y fichas con medida y propuesta (DESIGN.md 12.3). */
export function HallazgosMapa({ mapa, cargando, midiendo }: Props) {
  const [filtro, setFiltro] = useState<Filtro>(SIN)
  const lista = useRef<HTMLUListElement>(null)
  const hs = mapa.lista
  const visibles = hs.filter((h) => (!filtro.abiertos || h.abierto) && (!filtro.servicio || h.servicio === filtro.servicio))
  const servicios = [...new Set(hs.map((h) => h.servicio))]
  const cuenta = (f: (h: HallazgoMapa) => boolean) => hs.filter(f).length
  const activo = mapa.activo?.id ?? null
  const nAbiertos = cuenta((h) => h.estado === 'abierto'), nResueltos = cuenta((h) => h.estado === 'resuelto')

  useEffect(() => {
    if (activo) lista.current?.querySelector(`[data-hallazgo="${activo}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [activo])

  const teclas = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'Escape') { mapa.soltar(); return }
    const botones = [...(lista.current?.querySelectorAll<HTMLButtonElement>(':scope > li > button') ?? [])]
    const i = botones.indexOf(document.activeElement as HTMLButtonElement)
    const paso = e.key === 'j' || e.key === 'ArrowDown' ? 1 : e.key === 'k' || e.key === 'ArrowUp' ? -1 : 0
    if (!paso || !botones.length) return
    e.preventDefault()
    botones[Math.min(Math.max(i + paso, 0), botones.length - 1)]?.focus()
  }

  return (
    <div className={barra.barra}>
      <div className={barra.cabeza}>
        <div className={barra.fila}>
          <h2 className={barra.titulo}>Hallazgos del mapa <span className={estilos.cuenta}>{hs.length}</span></h2>
          <span className={barra.nota}>en {NOMBRE_VERSION[mapa.version]}</span>
        </div>
        <p className={barra.resumen}>
          <span><b className={estilos.mal}>{nAbiertos}</b> {nAbiertos === 1 ? 'abierto' : 'abiertos'}</span>
          <span><b className={estilos.bien}>{nResueltos}</b> {nResueltos === 1 ? 'resuelto' : 'resueltos'}</span>
          <span><Gravedad valor="alta" sinPalabra /> <b>{cuenta((h) => h.severidad === 'alta')}</b> alta</span>
          <span><Gravedad valor="media" sinPalabra /> <b>{cuenta((h) => h.severidad === 'media')}</b> media</span>
        </p>
        <div className={barra.filtros} role="group" aria-label="Filtrar hallazgos del mapa">
          <button type="button" className={barra.filtro} aria-pressed={!filtro.abiertos && !filtro.servicio} onClick={() => setFiltro(SIN)}>Todos</button>
          <button type="button" className={barra.filtro} aria-pressed={filtro.abiertos} onClick={() => setFiltro({ ...filtro, abiertos: !filtro.abiertos })}>Abiertos</button>
          {servicios.map((s) => (
            <button key={s} type="button" className={barra.filtro} aria-pressed={filtro.servicio === s}
              onClick={() => setFiltro({ ...filtro, servicio: filtro.servicio === s ? null : s })}>{s} <span className={barra.cuenta}>{cuenta((h) => h.servicio === s)}</span></button>
          ))}
        </div>
        <Muestra className={estilos.muestra}>{HONESTIDAD.cabeza}</Muestra>
      </div>
      {cargando ? <p className={barra.vacio}>Leyendo los hallazgos del mapa.</p>
        : !visibles.length ? (
          <div className={barra.vacio}><p>Ningún hallazgo con ese filtro en {NOMBRE_VERSION[mapa.version]}.</p><Boton onClick={() => setFiltro(SIN)}>Quitar filtro</Boton></div>
        ) : (
          <ul ref={lista} className={barra.lista} onKeyDown={teclas} aria-label="Hallazgos del mapa; j y k recorren la lista, Esc vuelve al encuadre del proyecto">
            {visibles.map((h) => <FichaHallazgoMapa key={h.id} h={h} activa={h.id === activo} midiendo={midiendo} alElegir={mapa.elegir} alVerPropuesta={mapa.verEnPropuesta} />)}
          </ul>
        )}
    </div>
  )
}
