import type { CSSProperties } from 'react'
import { colorOrganismo, nombreEntidad } from '../../dominio/organismos'
import { clases } from '../../ui'
import { decimal } from '../proyecto/caratula'
import type { FilaComparacion } from './comparacion'
import estilos from './TablaComparacion.module.css'

const EN: Record<FilaComparacion['enCorrida'], string> = { revisado: 'Revisado', sugerido: 'Sugerido', 'no-sugerido': 'No sugerido' }

interface Props { filas: FilaComparacion[]; maximo: number; elegido: string | null; alElegir: (e: string) => void }

/** Por organismo: reales con barra, Marlos, cobertura y precisión útil; lo que no se midió se escribe. */
export function TablaComparacion({ filas, maximo, elegido, alElegir }: Props) {
  return (
    <table className={estilos.tabla}>
      <thead>
        <tr>
          <th scope="col">Organismo</th><th scope="col" className={estilos.corrida}>En la corrida</th>
          <th scope="col" className={estilos.num}>Reales</th><th scope="col" className={estilos.barraCol}><span className="sr">Barra</span></th>
          <th scope="col" className={estilos.num}>Marlos</th><th scope="col" className={estilos.num}>Cobertura</th><th scope="col" className={estilos.num}>Precisión útil</th>
        </tr>
      </thead>
      <tbody>
        {filas.map((f) => {
          const m = f.metricas
          const medible = f.enCorrida === 'revisado' && m && m.n_real > 0
          return (
            <tr key={f.entidad} className={clases(elegido === f.entidad && estilos.elegida)} style={{ '--color-org': colorOrganismo(f.entidad) } as CSSProperties}>
              <th scope="row">
                {medible ? <button type="button" onClick={() => alElegir(f.entidad)} aria-pressed={elegido === f.entidad}><i aria-hidden="true" />{nombreEntidad(f.entidad)}</button>
                  : <span><i aria-hidden="true" />{nombreEntidad(f.entidad)}</span>}
                <small className={clases(estilos.movil, f.enCorrida === 'no-sugerido' && estilos.alerta)}>{EN[f.enCorrida]}</small>
              </th>
              <td className={clases(estilos.corrida, f.enCorrida === 'no-sugerido' && f.reales > 0 && estilos.alerta)}>{EN[f.enCorrida]}</td>
              <td className={estilos.num}>{f.reales}</td>
              <td className={estilos.barraCol}><span className={estilos.barra} style={{ '--p': maximo ? f.reales / maximo : 0 } as CSSProperties} /></td>
              {medible ? (
                <>
                  <td className={estilos.num}>{m.n_sim}</td>
                  <td className={estilos.num}>{m.cobertura_ponderada != null ? decimal(m.cobertura_ponderada / 100) : <i>por confirmar</i>}</td>
                  <td className={estilos.num}>{m.precision_util != null ? decimal(m.precision_util / 100) : <i>por confirmar</i>}</td>
                </>
              ) : f.enCorrida === 'revisado' ? <td colSpan={3} className={estilos.nota}>{f.reales ? 'por confirmar' : 'sin oficio real que comparar'}</td>
                : <td colSpan={3} className={estilos.nota}>{f.reales ? 'no se revisó en esta corrida' : 'no emitió oficio'}</td>}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
