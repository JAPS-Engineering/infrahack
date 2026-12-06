import type { Corrida, Proyecto } from '../../api/tipos'
import { nombreEntidad } from '../../dominio/organismos'
import { resumirComparacion } from './comparacion'
import { TablaComparacion } from './TablaComparacion'
import { useComparacion } from './useComparacion'
import estilos from './VistaComparacion.module.css'

interface Props { p: string; c: string; proyecto: Proyecto; corrida: Corrida | null; elegido: string | null; alElegir: (e: string) => void; alIcsara: () => void }

/** Momento 7: conclusión, tres cifras y la tabla por organismo contra el ICSARA real de la ronda 1. */
export function VistaComparacion({ p, c, proyecto, corrida, elegido, alElegir, alIcsara }: Props) {
  const d = useComparacion(p, c)
  if (d.estado !== 'listo') {
    const titulo = { cargando: 'Abriendo los oficios reales…', 'sin-evaluacion': 'Sin evaluación todavía.', error: 'No se pudo cargar la comparación.' }[d.estado]
    return (
      <div className={estilos.mesa}><div className={estilos.hoja}>
        <p className={estilos.rotulo}>Comparación con el ICSARA real</p>
        <h1 className={estilos.titular}>{titulo}</h1>
        {d.estado === 'sin-evaluacion' && <p className={estilos.texto}>La comparación se calcula al terminar una corrida a ciegas, con
          <code> python -m marlos evaluar</code>. Mientras tanto, el borrador del ICSARA está completo.</p>}
        <button type="button" className={estilos.volver} onClick={alIcsara}>Volver al ICSARA</button>
      </div></div>
    )
  }
  const r = resumirComparacion(d.reales, d.evaluacion, proyecto.organismos, corrida?.organismos ?? [])
  const max = Math.max(...r.filas.map((f) => f.reales), 1)
  const cobertura = r.coberturaRevisados != null ? Math.round(r.coberturaRevisados * 100) : null
  return (
    <div className={estilos.mesa}>
      <div className={estilos.hoja}>
        <button type="button" className={estilos.volver} onClick={alIcsara}>Volver al ICSARA</button>
        <p className={estilos.rotulo}>Comparación con el ICSARA real, ronda 1</p>
        <h1 className={estilos.titular}>{r.titular}</h1>
        <p className={estilos.texto}>Los oficios reales estuvieron ocultos durante la corrida. Al abrirlos, {r.sugeridosConOficio} de
          los {r.sugeridos} organismos sugeridos sí observaron este EIA{r.faltaron.length ? `; ${r.faltaron.length} que observaron no estaban en la lista` : ''}.
          {cobertura != null && ` En los ${r.revisadosEvaluados.length} organismos revisados, Argos cubrió ${cobertura} % de lo que pidieron.`}</p>
        <dl className={estilos.cifras}>
          <div><dt>{r.totalReales}</dt><dd>observaciones reales en los oficios de la ronda 1, de {r.organismosConOficio} organismos</dd></div>
          <div><dt>{r.sugeridosConOficio} <small>de {r.sugeridos}</small></dt>
            <dd>organismos sugeridos que emitieron oficio{r.sugeridosSinOficio.length ? `; ${r.sugeridosSinOficio.map(nombreEntidad).join(', ')} no lo ${r.sugeridosSinOficio.length === 1 ? 'hizo' : 'hicieron'}` : ''}</dd></div>
          <div><dt>{r.desdeSugeridos} <small>de {r.totalReales}</small></dt><dd>observaciones reales que venían de organismos sugeridos</dd></div>
        </dl>
        <h2 className={estilos.subtitulo}>Por organismo</h2>
        <TablaComparacion filas={r.filas} maximo={max} elegido={elegido} alElegir={alElegir} />
      </div>
    </div>
  )
}
