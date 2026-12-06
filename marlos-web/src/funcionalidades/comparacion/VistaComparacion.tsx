import type { Corrida, Proyecto } from '../../api/tipos'
import { metricasComparacion, porcentaje, type MetricasComparacion } from '../../dominio/metricasComparacion'
import { nombreEntidad } from '../../dominio/organismos'
import { formato } from '../proyecto/caratula'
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
  const m = metricasComparacion(d.reales, d.evaluacion)
  const uno = m.evaluados.length === 1
  return (
    <div className={estilos.mesa}>
      <div className={estilos.hoja}>
        <button type="button" className={estilos.volver} onClick={alIcsara}>Volver al ICSARA</button>
        <p className={estilos.rotulo}>Comparación con el ICSARA real, ronda 1</p>
        <h1 className={estilos.titular}>{r.titular}</h1>
        <p className={estilos.texto}>Los oficios reales estuvieron ocultos durante la corrida. Al abrirlos, {r.sugeridosConOficio} de
          los {r.sugeridos} organismos sugeridos sí observaron este EIA{r.faltaron.length ? `; ${r.faltaron.length} que observaron no estaban en la lista` : ''}.
          {m.cobertura.proporcion != null && (uno
            ? ` En el organismo revisado, Argos cubrió ${porcentaje(m.cobertura.proporcion)} de lo que pidió.`
            : ` En los ${m.evaluados.length} organismos revisados, Argos cubrió ${porcentaje(m.cobertura.proporcion)} de lo que pidieron.`)}</p>
        <h2 className={estilos.rotuloCifras}>Cómo le fue a Argos</h2>
        <Metricas m={m} />
        <h2 className={estilos.rotuloCifras}>A quién se preguntó</h2>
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

const cifra = (x: number) => formato.format(x)
const cubiertas = (x: number) => x.toLocaleString('es-CL', { maximumFractionDigits: 1 })

/** Primera fila: cobertura y precisión globales, organismos revisados y alcance, en porcentaje con su fracción. */
function Metricas({ m }: { m: MetricasComparacion }) {
  if (!m.evaluados.length) {
    return (
      <p className={estilos.sinMetricas}>Todavía no hay organismos revisados con juicio en esta corrida. La cobertura y la precisión
        útil aparecen cuando el juez compare al menos uno de los {m.organismos.observaron} organismos que observaron con su oficio real.</p>
    )
  }
  const { cobertura: c, precision: p, organismos: o, alcance: a } = m
  const utiles = [p.aciertos && `${cifra(p.aciertos)} aciertos`, p.anticipa && `${cifra(p.anticipa)} anticipan una ronda posterior`,
    p.validas && `${cifra(p.validas)} válidas no pedidas`].filter(Boolean) as string[]
  return (
    <dl className={estilos.metricas}>
      <div>
        <dt>{porcentaje(c.proporcion)}</dt>
        <dd><b>Cobertura ponderada</b>{cubiertas(c.cubiertas)} de {cifra(c.base)} observaciones reales cubiertas, completas {cifra(c.completas)} y
          parciales {cifra(c.parciales)}</dd>
      </div>
      <div>
        <dt>{porcentaje(p.proporcion) ?? <i>por confirmar</i>}</dt>
        <dd><b>Precisión útil</b>{p.base ? <>{cifra(p.utiles)} de {cifra(p.base)} observaciones de Argos útiles{utiles.length ? `: ${utiles.join(', ').replace(/, ([^,]*)$/, ' y $1')}` : ''}</>
          : 'Argos no dejó observaciones que juzgar en los organismos revisados'}</dd>
      </div>
      <div>
        <dt>{porcentaje(o.proporcion)}</dt>
        <dd><b>Organismos revisados</b>{o.revisados} de {o.observaron} organismos que observaron</dd>
      </div>
      <div>
        <dt>{porcentaje(a.proporcion)}</dt>
        <dd><b>Observaciones reales al alcance</b>{cifra(a.reales)} de {cifra(a.total)} observaciones reales de la ronda 1 son de organismos revisados</dd>
      </div>
    </dl>
  )
}
