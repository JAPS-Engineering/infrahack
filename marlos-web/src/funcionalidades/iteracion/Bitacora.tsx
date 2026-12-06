import { memo, useEffect, useRef, useState, type CSSProperties } from 'react'
import { mmss } from '../../dominio/iteracion'
import { Boton, Gravedad, clases } from '../../ui'
import type { Grupo } from './bitacora'
import estilos from './Bitacora.module.css'

interface Props { grupos: Grupo[]; aplicados: number; total: number; abiertas: number; resueltas: number; alVolver?: () => void }

const VISIBLES = 3

/** Bitácora (derecha): cuenta, resumen y eventos por etapa; las etapas viejas se pliegan. */
export const Bitacora = memo(function Bitacora({ grupos, aplicados, total, abiertas, resueltas, alVolver }: Props) {
  const [todo, setTodo] = useState(false)
  const volver = useRef<HTMLButtonElement>(null)
  // en 390 la bitácora abre como hoja: el foco va a "Volver a la iteración"
  useEffect(() => { if (alVolver) volver.current?.focus() }, [alVolver])
  const vistos = todo ? grupos : grupos.slice(0, VISIBLES)
  const plegados = todo ? [] : grupos.slice(VISIBLES)
  return (
    <div className={estilos.bitacora}>
      <div className={estilos.cab}>
        {alVolver && <Boton ref={volver} variante="fantasma" className={estilos.volver} onClick={alVolver}>Volver a la iteración</Boton>}
        <div className={estilos.fila}><h2>Bitácora</h2><span className={estilos.nota}>{aplicados} de {total} eventos</span></div>
        <p className={estilos.resumen}><span><b className={estilos.mal}>{abiertas}</b> observaciones abiertas</span><span><b className={estilos.bien}>{resueltas}</b> resueltas</span><span>más reciente arriba</span></p>
      </div>
      <ul className={estilos.lista} aria-label="Eventos de la iteración, el más reciente arriba">
        {vistos.map((g) => [
          <li key={`g${g.etapa}`} className={estilos.grupo}><span>{g.nombre}</span><span className={estilos.cuenta}>{g.nota}</span></li>,
          ...g.entradas.map((e) => (
            <li key={e.clave} className={clases(estilos.ev, e.obs && estilos.obs, e.actual && estilos.actual, e.sigue && estilos.sigue)} aria-current={e.actual ? 'true' : undefined}>
              <span className={estilos.t}>{mmss(e.t)}</span>
              <div>
                <span className={estilos.quien}><i style={{ '--c': `var(${e.token})` } as CSSProperties} aria-hidden="true" />{e.quien}
                  {e.simulado && <small>simulado</small>}
                  {e.obs?.gravedad && <Gravedad valor={e.obs.gravedad} />}
                  {e.obs && <span className={estilos.n}>N.º {e.obs.n}</span>}
                  {e.sigue && <small>sigue</small>}</span>
                <p className={estilos.tx}>{e.texto}</p>
                {e.efectos.length > 0 && (
                  <div className={estilos.res}>{e.efectos.map((f) => (
                    <span key={f.texto} className={f.tipo === 'ok' ? estilos.ok : estilos.abre}>
                      {f.tipo === 'ok' && <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5l2.6 2.5L10 3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}{f.texto}
                    </span>))}</div>
                )}
              </div>
            </li>
          )),
        ])}
        {plegados.length > 0 && (
          <li className={estilos.plegado}>
            <span>{plegados.map((g) => `${g.nombre}, ${g.entradas.length} eventos`).join('; ')}</span>
            <Boton variante="fantasma" tamano="compacto" onClick={() => setTodo(true)}>Mostrar</Boton>
          </li>
        )}
      </ul>
    </div>
  )
})
