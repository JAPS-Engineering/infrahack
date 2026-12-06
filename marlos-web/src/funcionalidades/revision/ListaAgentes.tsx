import { memo, type CSSProperties } from 'react'
import type { Agente } from '../../dominio/revision'
import { colorOrganismo, letraGrupo, nombreEntidad, nombreGrupo } from '../../dominio/organismos'
import { FichaCircular, Rotulo, clases } from '../../ui'
import { useDocs } from '../proyecto/contextoDocs'
import estilos from './ListaAgentes.module.css'

const Fila = memo(function Fila({ a, conLetra }: { a: Agente; conLetra: boolean }) {
  const { nombre } = useDocs()
  const pags = a.pagIni != null ? (a.pagFin && a.pagFin !== a.pagIni ? `, págs. ${a.pagIni} a ${a.pagFin}` : `, pág. ${a.pagIni}`) : ''
  const que = a.estado === 'termino' ? `Terminó${a.segundos != null ? ` en ${Math.round(a.segundos)} s` : ''}`
    : a.estado === 'error' ? `Se detuvo: ${a.error ?? 'error del motor'}`
    : a.estado === 'busca' ? `Busca “${a.patron ?? ''}”`
    : a.doc ? `${nombre(a.doc)}${pags}` : 'Preparando su lectura'
  return (
    <li className={clases(a.estado === 'termino' && estilos.listo, a.estado === 'error' && estilos.error)}
      style={{ '--color-org': colorOrganismo(a.entidad) } as CSSProperties}>
      <FichaCircular entidad={a.entidad} letra={conLetra ? letraGrupo(a.grupo) : null} />
      <span className={estilos.que}>
        <b>{nombreEntidad(a.entidad)} <small>{nombreGrupo(a.grupo)}</small></b>
        <span title={que}>{(a.estado === 'leyendo' || a.estado === 'busca') && <i className={estilos.punto} aria-hidden="true" />}{que}</span>
      </span>
      <span className={estilos.n} aria-label={`${a.n} ${a.n === 1 ? 'problema' : 'problemas'}`}>{a.n}</span>
    </li>
  )
})

interface Props { agentes: Agente[]; enCola: number; total: number | null; listos: number; conLetra: (e: string) => boolean }

/** Agentes con estado escrito: leyendo documento y página, terminó, en cola. */
export function ListaAgentes({ agentes, enCola, total, listos, conLetra }: Props) {
  return (
    <section aria-labelledby="t-agentes">
      <Rotulo id="t-agentes" extra={`${listos} de ${total ?? agentes.length} listos`}>Agentes</Rotulo>
      <ul className={estilos.agentes}>
        {agentes.map((a) => <Fila key={a.id} a={a} conLetra={conLetra(a.entidad)} />)}
        {enCola > 0 && (
          <li className={estilos.cola}>
            <span className={estilos.fichaCola} aria-hidden="true">+{enCola}</span>
            <span className={estilos.que}><b>{enCola} en cola</b><span>Empiezan apenas termine otro agente</span></span>
            <span />
          </li>
        )}
      </ul>
    </section>
  )
}
