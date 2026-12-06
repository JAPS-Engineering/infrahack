import type { NodoApi } from '../../api/tipos'
import { siglaDocumento } from '../../dominio/documentos'
import type { FaltanteCitado } from '../../dominio/faltantes'
import estilos from './ListaFaltantes.module.css'

/** "Faltan 15": cada anexo citado que no viene, cuántas veces se cita, la cita literal y dónde. */
export function ListaFaltantes({ faltantes, docs }: { faltantes: FaltanteCitado[]; docs: Record<string, NodoApi> }) {
  return (
    <>
      <div className={estilos.cabeza}>
        <div className={estilos.fila}>
          <h2 className={estilos.titulo}>Faltan <span>{faltantes.length}</span></h2>
          <span className={estilos.nota}>citados por el EIA</span>
        </div>
        <p className={estilos.texto}>El EIA los nombra, pero no vienen en el material. Los agentes los verán como faltantes y cualquier
          cita a ellos queda sin verificar.</p>
      </div>
      <ul className={estilos.lista}>
        {faltantes.map((f) => {
          const desde = docs[f.desde]
          return (
            <li key={f.doc.id}>
              <span className={estilos.icono} aria-hidden="true">?</span>
              <div>
                <p className={estilos.nombre}><b>Anexo {f.doc.anexo}</b> {f.veces ? `citado ${f.veces} ${f.veces === 1 ? 'vez' : 'veces'}` : 'sin cita literal'}</p>
                {f.cita && <q className={estilos.cita}>{f.cita}</q>}
                {desde && <p className={estilos.donde}>{siglaDocumento(desde)}{f.pagina ? `, pág. ${f.pagina}` : ''}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
