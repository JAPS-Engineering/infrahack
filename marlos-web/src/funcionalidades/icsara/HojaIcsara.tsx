import { useMemo } from 'react'
import { urlIcsara } from '../../api/cliente'
import type { ObservacionIcsara as Obs, Proyecto } from '../../api/tipos'
import { capitulosConExtra } from '../../dominio/capitulos'
import type { EstadoRevision } from '../../dominio/revision'
import { claseBoton } from '../../ui'
import { lugar } from '../proyecto/caratula'
import { ObservacionIcsara } from './ObservacionIcsara'
import { useIcsara } from './useIcsara'
import estilos from './HojaIcsara.module.css'

interface Props { p: string; c: string; proyecto: Proyecto; estado: EstadoRevision; final: boolean; alComparacion: () => void }

/** Hoja blanca del borrador: membrete, capítulos en el orden fijo, observaciones numeradas y descargas. */
export function HojaIcsara({ p, c, proyecto, estado, final, alComparacion }: Props) {
  const { obs, nuevas } = useIcsara(p, c, estado.icsara.version)
  const porCap = useMemo(() => {
    const m = new Map<string, Obs[]>()
    for (const o of obs ?? []) m.set(o.capitulo_icsara, [...(m.get(o.capitulo_icsara) ?? []), o])
    return m
  }, [obs])
  const capitulos = capitulosConExtra(porCap.keys())
  const orgs = new Set((obs ?? []).flatMap((o) => o.organismos)).size
  const comparable = final && proyecto.ciego && estado.estado === 'terminada'
  return (
    <div className={estilos.mesa}>
      <div className={estilos.descargas}>
        {comparable && <button type="button" className={claseBoton({ className: estilos.soloMovil })} onClick={alComparacion}>Ver comparación</button>}
        <a className={claseBoton()} href={urlIcsara(p, c, 'md')} download>Descargar .md</a>
        <a className={claseBoton()} href={urlIcsara(p, c, 'json')} download={`ICSARA-${p}-${c}.json`}>Descargar .json</a>
      </div>
      <article className={estilos.hoja} aria-labelledby="t-icsara">
        <header className={estilos.membrete}>
          <div>
            <p className={estilos.rotulo}>Borrador de ICSARA, generado por Marlos</p>
            <h1 id="t-icsara" className={estilos.titulo}>{proyecto.nombre}</h1>
            <p className={estilos.datos}>{proyecto.tipo_presentacion || 'EIA'}{proyecto.seia_id ? `, expediente ${proyecto.seia_id}` : ''}.
              {proyecto.titular ? ` Titular: ${proyecto.titular}.` : ''} {lugar(proyecto)}.</p>
          </div>
          {!final && <span className={estilos.sello}>Se arma en vivo</span>}
        </header>
        <p className={estilos.intro}>{obs == null ? 'Leyendo el borrador…' : `${obs.length} ${obs.length === 1 ? 'observación' : 'observaciones'} de ${orgs} ${orgs === 1 ? 'organismo' : 'organismos'}.`} Las
          observaciones se ordenan por capítulo y se numeran dentro de cada uno; el número cambia si entra una anterior en el mismo capítulo.
          Es una simulación: no reemplaza el pronunciamiento de los organismos.</p>
        {capitulos.map((cap, i) => {
          const lista = porCap.get(cap.clave) ?? []
          return (
            <section key={cap.clave} id={`cap-${cap.clave}`} className={estilos.capitulo} aria-labelledby={`tc-${cap.clave}`}>
              <h2 id={`tc-${cap.clave}`} className={estilos.capTitulo}>
                <span className={estilos.capN}>{i + 1}</span>{cap.nombre}
                <span className={estilos.capCuenta}>{lista.length ? `${lista.length} ${lista.length === 1 ? 'observación' : 'observaciones'}` : ''}</span>
              </h2>
              {lista.length ? <ol className={estilos.lista}>{lista.map((o) => <ObservacionIcsara key={o.id} o={o} nueva={nuevas.has(o.id)} />)}</ol>
                : <p className={estilos.vacio}>Sin observaciones todavía.</p>}
            </section>
          )
        })}
      </article>
    </div>
  )
}
