import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { Hallazgo } from '../../api/tipos'
import { porGravedad, conCitaSinVerificar } from '../../dominio/revision'
import { nombreEntidad } from '../../dominio/organismos'
import { Boton, Gravedad } from '../../ui'
import { FichaProblema } from './FichaProblema'
import { SIN_FILTRO, filtrar, hayFiltro, textoVacio, type Filtro } from './filtros'
import { useFlip } from './useFlip'
import estilos from './BarraProblemas.module.css'

interface Props {
  hallazgos: Hallazgo[]
  activo: string | null
  llegadas: Map<string, number>
  animar: boolean
  sinCitas?: boolean
  vacio: ReactNode
  alAbrir: (h: Hallazgo, cita?: number) => void
}

/** Barra derecha: "Problemas N", resumen por gravedad, filtros y fichas, la más nueva arriba. */
export function BarraProblemas({ hallazgos, activo, llegadas, animar, sinCitas, vacio, alAbrir }: Props) {
  const [filtro, setFiltro] = useState<Filtro>(SIN_FILTRO)
  const [porOrg, setPorOrg] = useState(false)
  const lista = useRef<HTMLUListElement>(null)
  const quitar = useRef<HTMLButtonElement>(null)
  const g = porGravedad(hallazgos)
  const orgs = [...new Set(hallazgos.map((h) => h.entidad))]
  const nSin = hallazgos.filter(conCitaSinVerificar).length
  const visibles = filtrar(hallazgos, filtro).slice().reverse()
  const ahora = performance.now()
  useFlip(lista, hallazgos.length, animar)
  const desplazado = useRef<string | null>(null)
  useEffect(() => {
    if (!activo || desplazado.current === activo) return
    const el = lista.current?.querySelector(`[data-hallazgo="${activo}"]`)
    if (el) { el.scrollIntoView({ block: 'nearest' }); desplazado.current = activo }
  }, [activo, hallazgos.length])

  const teclas = (e: KeyboardEvent<HTMLUListElement>) => {
    const botones = [...(lista.current?.querySelectorAll<HTMLButtonElement>(':scope > li > button') ?? [])]
    const i = botones.indexOf(document.activeElement as HTMLButtonElement)
    const paso = e.key === 'j' || e.key === 'ArrowDown' ? 1 : e.key === 'k' || e.key === 'ArrowUp' ? -1 : 0
    if (!paso || !botones.length) return
    e.preventDefault()
    botones[Math.min(Math.max(i + paso, 0), botones.length - 1)]?.focus()
  }

  return (
    <div className={estilos.barra}>
      <div className={estilos.cabeza}>
        <div className={estilos.fila}>
          <h2 className={estilos.titulo}>Problemas <span>{hallazgos.length}</span></h2>
          <span className={estilos.nota}>más reciente arriba</span>
        </div>
        <p className={estilos.resumen}>
          <span><Gravedad valor="alta" sinPalabra /> <b>{g.alta}</b> alta</span>
          <span><Gravedad valor="media" sinPalabra /> <b>{g.media}</b> media</span>
          <span><Gravedad valor="baja" sinPalabra /> <b>{g.baja}</b> baja</span>
        </p>
        <div className={estilos.filtros} role="group" aria-label="Filtros de problemas">
          <button type="button" className={estilos.filtro} aria-pressed={!hayFiltro(filtro)} onClick={() => { setFiltro(SIN_FILTRO); setPorOrg(false) }}>Todos</button>
          <button type="button" className={estilos.filtro} aria-pressed={filtro.alta} onClick={() => setFiltro({ ...filtro, alta: !filtro.alta })}>Alta</button>
          <button type="button" className={estilos.filtro} aria-pressed={porOrg || filtro.organismo != null} aria-expanded={porOrg}
            onClick={() => { setPorOrg(!porOrg); if (porOrg) setFiltro({ ...filtro, organismo: null }) }}>Por organismo</button>
          <button type="button" className={estilos.filtro} aria-pressed={filtro.sinVerificar} onClick={() => setFiltro({ ...filtro, sinVerificar: !filtro.sinVerificar })}>
            Sin verificar <span className={estilos.cuenta}>{nSin}</span></button>
        </div>
        {porOrg && (
          <div className={estilos.filtros} role="group" aria-label="Organismo">
            {orgs.map((o) => (
              <button key={o} type="button" className={estilos.filtro} aria-pressed={filtro.organismo === o}
                onClick={() => setFiltro({ ...filtro, organismo: filtro.organismo === o ? null : o })}>{nombreEntidad(o)}</button>
            ))}
          </div>
        )}
      </div>
      {!hallazgos.length ? <div className={estilos.vacio}>{vacio}</div>
        : !visibles.length ? (
          <div className={estilos.vacio}>
            <p>{textoVacio(filtro)}</p>
            <Boton ref={quitar} onClick={() => setFiltro(SIN_FILTRO)}>Quitar filtro</Boton>
          </div>
        ) : (
          <ul ref={lista} className={estilos.lista} onKeyDown={teclas} aria-label="Problemas encontrados; j y k recorren la lista">
            {visibles.map((h) => {
              const t = llegadas.get(h.id)
              const edad = animar && t != null && ahora - t < 6000 ? ahora - t : null
              return <FichaProblema key={h.id} h={h} activa={h.id === activo} edad={edad} sinCitas={sinCitas} alAbrir={alAbrir} />
            })}
          </ul>
        )}
    </div>
  )
}
