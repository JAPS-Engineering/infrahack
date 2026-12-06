import type { Cita as TipoCita } from '../../api/tipos'
import { textoLegible } from '../../dominio/textos'
import { Sello, clases } from '../../ui'
import { useDocs } from '../proyecto/contextoDocs'
import estilos from './Cita.module.css'

interface Props { cita: TipoCita; alAbrir?: () => void }

/** Cita con filete izquierdo: sólido si está verificada, punteado ocre si no; enlace al lector. */
export function Cita({ cita, alAbrir }: Props) {
  const { nodo, nombre } = useDocs()
  const doc = nodo(cita.doc)
  const donde = `${nombre(cita.doc)}${cita.pagina ? `, pág. ${cita.pagina}` : ''}`
  const razon = !cita.doc || !doc ? 'sin documento' : doc.faltante ? 'documento faltante' : 'no aparece en el texto'
  return (
    <div className={clases(estilos.cita, !cita.verificada && estilos.sinVerificar)}>
      {cita.verificada ? <q className={estilos.texto}>{textoLegible(cita.texto)}</q>
        : <p className={estilos.tenue}>{doc?.faltante ? `${nombre(cita.doc)} no está en el material entregado; la cita no se pudo verificar.` : `“${textoLegible(cita.texto)}”`}</p>}
      <div className={estilos.donde}>
        {cita.verificada && alAbrir ? <button type="button" className={estilos.enlace} onClick={alAbrir}>{donde}</button> : <span>{donde}</span>}
        <Sello verificada={cita.verificada} texto={cita.verificada ? 'Cita verificada' : `Sin verificar: ${razon}`} />
      </div>
    </div>
  )
}
