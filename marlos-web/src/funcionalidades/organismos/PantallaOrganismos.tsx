import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api/cliente'
import type { Motor } from '../../api/tipos'
import { BarraSuperior } from '../../cascara/BarraSuperior'
import { Cascara } from '../../cascara/Cascara'
import type { Navegar } from '../../rutas/tipos'
import { Boton, Caratula, Rotulo } from '../../ui'
import { antetitulo, celdasBase, subtitulo } from '../proyecto/caratula'
import { PantallaEspera } from '../proyecto/PantallaEspera'
import { useProyecto } from '../proyecto/useProyecto'
import { HojaOrganismos } from './HojaOrganismos'
import { SelectorMotor } from './SelectorMotor'
import { TablaEstimacion } from './TablaEstimacion'
import { MOTORES, useEstimacion } from './useMotores'
import estilos from './PantallaOrganismos.module.css'

/** Momento 3: organismos con puntaje y motivos, motor y estimación. */
export function PantallaOrganismos({ p, navegar }: { p: string; navegar: Navegar }) {
  const { proyecto, error } = useProyecto(p, false)
  const [marcados, setMarcados] = useState<Set<string> | null>(null)
  const [motor, setMotor] = useState<Motor>('inkling')
  const [verMotor, setVerMotor] = useState(false)
  const [lanzando, setLanzando] = useState(false)
  const [errorLanzar, setErrorLanzar] = useState<string | null>(null)
  useEffect(() => {
    if (proyecto && !marcados) setMarcados(new Set(proyecto.organismos.filter((o) => o.sugerido).map((o) => o.entidad)))
  }, [proyecto, marcados])
  const orden = proyecto?.organismos.map((o) => o.entidad).filter((e) => marcados?.has(e)) ?? []
  const { est, calculando, error: errorEst, noDisponible: motorNo } = useEstimacion(p, motor, orden)
  const [noDisponible, setNoDisponible] = useState<Record<string, string | null>>({})
  useEffect(() => { if (motorNo) setNoDisponible((x) => (x[motor] === motorNo ? x : { ...x, [motor]: motorNo })) }, [motor, motorNo])
  const alCambiar = useCallback((e: string, si: boolean) => setMarcados((m) => {
    const n = new Set(m)
    if (si) n.add(e); else n.delete(e)
    return n
  }), [])

  if (!proyecto || !marcados) return <PantallaEspera error={error} paso={3} />
  const razon = !orden.length ? 'Marca al menos un organismo.' : noDisponible[motor] ? noDisponible[motor] : null
  const lanzar = async () => {
    setLanzando(true); setErrorLanzar(null)
    try {
      const { corrida } = await api.lanzar(p, motor, orden)
      navegar({ pantalla: 'corrida', p, c: corrida, vista: 'grafo', h: null, ritmo: null })
    } catch (e) { setErrorLanzar((e as Error).message); setLanzando(false) }
  }
  const nombreMotor = MOTORES.find((m) => m.id === motor)?.nombre ?? motor
  const etiqueta = `Revisar con ${orden.length} ${orden.length === 1 ? 'organismo' : 'organismos'}`
  const celdas = [...celdasBase(proyecto), { rotulo: 'PAS citados', valor: proyecto.resumen?.pas_citados.join(', ') || 'ninguno', ancho: true }]

  return (
    <Cascara barra={<BarraSuperior paso={3} nombre={proyecto.nombre} subtitulo={subtitulo(proyecto)} />}
      movil={verMotor ? 'der' : 'centro'} etiquetaDer="Motor y estimación"
      izquierda={
        <>
          <Caratula antetitulo={antetitulo(proyecto)} titulo={proyecto.nombre} celdas={celdas.filter((c) => c.rotulo !== 'Titular')} />
          <section className={estilos.bloque} aria-labelledby="t-como">
            <Rotulo id="t-como">Cómo se sugiere</Rotulo>
            <p className={estilos.texto}>El puntaje suma cuatro señales: proyectos del mismo sector que el organismo observó (45 %),
              proyectos de la región (15 %), temas del EIA que suele observar (30 %) y PAS citados que ha observado (10 %). Se
              sugieren los 12 de mayor puntaje sobre 0,30; la línea bermellón marca ese mínimo.</p>
          </section>
        </>
      }
      centro={
        <>
          <HojaOrganismos organismos={proyecto.organismos} marcados={marcados} alCambiar={alCambiar} />
          <div className={estilos.pieMovil}>
            <p><b>{orden.length} organismos</b>, motor {nombreMotor}
              <button type="button" className={estilos.cambiar} onClick={() => setVerMotor(true)}>Cambiar motor</button></p>
            <Boton variante="primario" tamano="grande" ancho disabled={!!razon || lanzando} onClick={() => void lanzar()}>{etiqueta}</Boton>
          </div>
        </>
      }
      derecha={
        <div className={estilos.derecha}>
          <button type="button" className={estilos.volver} onClick={() => setVerMotor(false)}>Volver a organismos</button>
          <SelectorMotor motor={motor} alElegir={setMotor} noDisponible={noDisponible} />
          <TablaEstimacion est={est} calculando={calculando} error={errorEst} />
          <div className={estilos.accion}>
            <Boton variante="primario" tamano="grande" ancho disabled={!!razon || lanzando} aria-busy={lanzando}
              aria-describedby="razon-revisar" onClick={() => void lanzar()}>{etiqueta}</Boton>
            <p id="razon-revisar" className={errorLanzar ? estilos.error : estilos.nota}>
              {errorLanzar ?? razon ?? (proyecto.ciego ? 'A ciegas: los oficios reales siguen ocultos.' : 'Los agentes leen solo el material del EIA.')}
            </p>
          </div>
        </div>
      } />
  )
}
