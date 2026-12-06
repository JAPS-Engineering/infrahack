import { useCallback, useMemo, useRef } from 'react'
import { urlIcsara } from '../../api/cliente'
import type { ObservacionIcsara as Obs, Proyecto } from '../../api/tipos'
import { capitulosConExtra } from '../../dominio/capitulos'
import type { EstadoRevision } from '../../dominio/revision'
import { claseBoton } from '../../ui'
import { useLectura } from '../corrida/useLectura'
import { Lector } from '../detalle/Lector'
import { lugar } from '../proyecto/caratula'
import { ObservacionIcsara } from './ObservacionIcsara'
import { useIcsara } from './useIcsara'
import estilos from './HojaIcsara.module.css'

interface Props { p: string; c: string; proyecto: Proyecto; estado: EstadoRevision; final: boolean; alComparacion: () => void }

/** Hoja blanca del borrador: membrete, capítulos en el orden fijo, observaciones numeradas y descargas. */
export function HojaIcsara({ p, c, proyecto, estado, final, alComparacion }: Props) {
  const { borrador, reintentar } = useIcsara(p, c, estado.icsara.version)
  const obs = borrador.estado === 'listo' ? borrador.obs : null
  const lectura = useLectura(null)
  const origen = useRef<HTMLElement | null>(null)
  const { abrirCita } = lectura
  const alLeer = useCallback((o: Obs, indice: number) => {
    origen.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    abrirCita(o, indice)
  }, [abrirCita])
  const porCap = useMemo(() => {
    const m = new Map<string, Obs[]>()
    for (const o of obs ?? []) m.set(o.capitulo_icsara, [...(m.get(o.capitulo_icsara) ?? []), o])
    return m
  }, [obs])
  const capitulos = capitulosConExtra(porCap.keys())
  const orgs = new Set((obs ?? []).flatMap((o) => o.organismos)).size
  const comparable = final && proyecto.ciego && estado.estado === 'terminada'
  return (
    <>
      <div className={estilos.mesa}>
        <div className={estilos.descargas}>
          {comparable && <button type="button" className={claseBoton({ className: estilos.soloMovil })} onClick={alComparacion}>Ver comparación</button>}
          {obs && <>
            <a className={claseBoton()} href={urlIcsara(p, c, 'md')} download>Descargar .md</a>
            <a className={claseBoton()} href={urlIcsara(p, c, 'json')} download={`ICSARA-${p}-${c}.json`}>Descargar .json</a>
          </>}
        </div>
        <article className={estilos.hoja} aria-labelledby="t-icsara">
          <header className={estilos.membrete}>
            <div>
              <p className={estilos.rotulo}>Borrador de ICSARA, generado por Argos</p>
              <h1 id="t-icsara" className={estilos.titulo}>{proyecto.nombre}</h1>
              <p className={estilos.datos}>{proyecto.tipo_presentacion || 'EIA'}{proyecto.seia_id ? `, expediente ${proyecto.seia_id}` : ''}.
                {proyecto.titular ? ` Titular: ${proyecto.titular}.` : ''} {lugar(proyecto)}.</p>
            </div>
          </header>
          {borrador.estado === 'cargando' && <p role="status">Leyendo el borrador…</p>}
          {borrador.estado === 'ausente' && <p role="status">El borrador del ICSARA todavía no está disponible.</p>}
          {borrador.estado === 'error' && <div role="alert">
            <p>No se pudo leer el borrador del ICSARA.</p>
            <button type="button" className={claseBoton()} onClick={reintentar}>Reintentar</button>
          </div>}
          {obs && <p className={estilos.intro}>{obs.length} {obs.length === 1 ? 'observación' : 'observaciones'} de {orgs} {orgs === 1 ? 'organismo' : 'organismos'}.
            {' '}Las observaciones se ordenan y numeran por capítulo. Es una simulación del pronunciamiento de los organismos.</p>}
          {borrador.estado === 'listo' && capitulos.map((cap, i) => {
            const lista = porCap.get(cap.clave) ?? []
            return (
              <section key={cap.clave} id={`cap-${cap.clave}`} className={estilos.capitulo} aria-labelledby={`tc-${cap.clave}`}>
                <h2 id={`tc-${cap.clave}`} className={estilos.capTitulo}>
                  <span className={estilos.capN}>{i + 1}</span>{cap.nombre}
                  <span className={estilos.capCuenta}>{lista.length ? `${lista.length} ${lista.length === 1 ? 'observación' : 'observaciones'}` : ''}</span>
                </h2>
                {lista.length ? <ol className={estilos.lista}>{lista.map((o) => <ObservacionIcsara key={o.id} o={o} nueva={borrador.nuevas.has(o.id)} alLeer={alLeer} />)}</ol>
                  : <p className={estilos.vacio}>{final ? 'Sin observaciones.' : 'Sin observaciones todavía.'}</p>}
              </section>
            )
          })}
        </article>
      </div>
      {lectura.actual && <Lector p={p} lectura={lectura.actual} alPagina={lectura.irPagina} volver="Volver al ICSARA"
        alCerrar={() => { lectura.cerrar(); origen.current?.focus() }} />}
    </>
  )
}
