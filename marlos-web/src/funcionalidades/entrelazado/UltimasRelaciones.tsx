import type { EnlaceApi, NodoApi } from '../../api/tipos'
import { nombreCorto, siglaDocumento } from '../../dominio/documentos'
import { leerMotivo } from '../../dominio/faltantes'
import { clases } from '../../ui'
import estilos from './UltimasRelaciones.module.css'

const VERBO: Record<string, string> = { parte_de: 'es parte de', remite_a: 'remite a', trata_tema: 'trata el tema de', pas: 'comparte PAS con' }

/** Las relaciones más nuevas, con su motivo. */
export function UltimasRelaciones({ enlaces, docs }: { enlaces: EnlaceApi[]; docs: Record<string, NodoApi> }) {
  const ultimas = enlaces.slice(-4).reverse()
  if (!ultimas.length) return <p className={estilos.vacio}>Las relaciones aparecen aquí apenas Marlos las encuentra.</p>
  return (
    <ul className={estilos.bitacora} aria-live="off">
      {ultimas.map((e, i) => {
        const de = docs[e.s], a = docs[e.t]
        if (!de || !a) return null
        const m = leerMotivo(e.motivo)
        return (
          <li key={`${e.s}-${e.t}-${i}`} className={clases(a.faltante && estilos.falta)}>
            <b>{siglaDocumento(de)} {VERBO[e.verbo]} {a.faltante ? nombreCorto(a) : nombreCorto(a)}</b>
            {a.faltante ? ', que no está en el material.' : '.'}
            {m.cita && <> Cita: “{m.cita}”{m.pagina ? `, pág. ${m.pagina}` : ''}.</>}
          </li>
        )
      })}
    </ul>
  )
}
