import { nombreCapitulo } from '../../dominio/capitulos'
import { nombreEntidad } from '../../dominio/organismos'
import { clases } from '../../ui'
import { useDetalleEvaluacion } from './useComparacion'
import estilos from './DetalleOrganismo.module.css'

const MARCA = { completa: 'Completa', parcial: 'Parcial', no: 'No' } as const

/** Organismo seleccionado, observación real por observación real, con Completa, Parcial o No. */
export function DetalleOrganismo({ p, c, entidad, motor }: { p: string; c: string; entidad: string | null; motor: string }) {
  const d = useDetalleEvaluacion(p, c, entidad)
  if (!entidad) return <p className={estilos.vacio}>Elige un organismo revisado en la tabla para ver sus observaciones reales una por una.</p>
  if (d === null) return <p className={estilos.vacio}>Abriendo el oficio de {nombreEntidad(entidad)}…</p>
  if (d === 'error') return <p role="alert" className={estilos.vacio}>No se pudo leer la evaluación de {nombreEntidad(entidad)}.</p>
  if (d === 'sin') return <p className={estilos.vacio}>{nombreEntidad(entidad)} no tiene juicio guardado para esta corrida.</p>
  const m = d.metricas
  return (
    <div className={estilos.detalle}>
      <div className={estilos.cabeza}>
        <h2 className={estilos.titulo}>{nombreEntidad(entidad)}, una por una</h2>
        <p className={estilos.texto}>{m.n_real} observaciones reales de {nombreEntidad(entidad)} en la ronda 1 frente a lo que encontró el
          revisor {motor}: {m.completas ?? 0} completas, {m.parciales ?? 0} parciales, {m.no ?? 0} sin encontrar.</p>
      </div>
      <ol className={estilos.lista}>
        {d.reales.map((r) => (
          <li key={r.id}>
            <span className={estilos.id}>{r.id}</span>
            <div>
              {r.capitulo_icsara && <p className={estilos.cap}>{nombreCapitulo(r.capitulo_icsara)}</p>}
              <p className={estilos.resumen}>{r.resumen ?? 'Texto de la observación por confirmar.'}</p>
              <details className={estilos.nota}><summary>Por qué</summary><p>{r.nota}</p></details>
            </div>
            <span className={clases(estilos.marca, estilos[r.cobertura])}><i aria-hidden="true" />{MARCA[r.cobertura]}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
