import type { Proyecto } from '../../api/tipos'
import type { EstadoRevision, ResumenAgentes } from '../../dominio/revision'
import { Caratula, Rotulo } from '../../ui'
import { antetitulo, celdasBase, formato } from '../proyecto/caratula'
import { ListaAgentes } from '../revision/ListaAgentes'
import estilos from './IzqRevision.module.css'

interface Props { proyecto: Proyecto; estado: EstadoRevision; resumen: ResumenAgentes; conLetra: (e: string) => boolean; nombreMotor: string }

/** Columna izquierda de la Revisión: carátula, agentes y uso del motor. */
export function IzqRevision({ proyecto, estado, resumen, conLetra, nombreMotor }: Props) {
  const rango = { leyendo: 0, busca: 0, error: 1, termino: 2 }
  const agentes = estado.ordenAgentes.map((id) => estado.agentes[id]!).sort((a, b) => rango[a.estado] - rango[b.estado])
  const tokens = estado.uso?.tokens ?? agentes.reduce((n, a) => n + (a.tokens ?? 0), 0)
  return (
    <>
      <Caratula antetitulo={antetitulo(proyecto)} titulo={proyecto.nombre} celdas={celdasBase(proyecto)}
        pie={proyecto.ciego ? <><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M1.5 8s2.4-4.5 6.5-4.5S14.5 8 14.5 8 12.1 12.5 8 12.5 1.5 8 1.5 8z" fill="none" stroke="currentColor" strokeWidth="1.3" /><path d="M2 14L14 2" stroke="currentColor" strokeWidth="1.3" /></svg>
          A ciegas: los oficios y el ICSARA real están ocultos hasta la comparación.</> : undefined} />
      <section className={estilos.bloque}>
        <ListaAgentes agentes={agentes} enCola={resumen.enCola} total={estado.totalAgentes} listos={resumen.terminaron} conLetra={conLetra} />
      </section>
      <section className={estilos.bloque} aria-labelledby="t-motor">
        <Rotulo id="t-motor">Motor y uso</Rotulo>
        <dl className={estilos.uso}>
          <div><dt>Motor</dt><dd>{nombreMotor}</dd></div>
          <div><dt>Tokens</dt><dd>{tokens ? formato.format(tokens) : estado.uso ? '0' : <i>por confirmar</i>}</dd></div>
          {estado.estimacion && <div><dt>Estimado</dt><dd>{formato.format(estado.estimacion.tokens)} tokens, {Math.round(estado.estimacion.minutos)} min</dd></div>}
        </dl>
      </section>
    </>
  )
}
