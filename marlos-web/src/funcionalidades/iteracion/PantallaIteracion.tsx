/* Vista Iteración (DESIGN.md 12.4, lámina 09): mapa, grafo de la evaluación y bitácora lado a lado, con la línea de
   tiempo abajo. Todo sale del evento que toca a ese segundo de iteracion.json (simulado); nada de temporizadores propios. */
import { useCallback, useMemo, useState } from 'react'
import type { IteracionArgos } from '../../api/tiposArgos'
import { BarraSuperior } from '../../cascara/BarraSuperior'
import { estadoEn, eventosHasta, observacionesAbiertas, observacionesResueltas } from '../../dominio/iteracion'
import { useEsMovil } from '../../movimiento/useEsMovil'
import { useMovimientoReducido } from '../../movimiento/useMovimientoReducido'
import { Boton, Muestra } from '../../ui'
import { HONESTIDAD } from '../mapa/contenido'
import { derivar } from '../mapa/geometria'
import type { DatosArgos } from '../mapa/useArgos'
import { AnuncioIteracion } from './AnuncioIteracion'
import { Bitacora } from './Bitacora'
import { bitacora } from './bitacora'
import { GrafoArgos } from './GrafoArgos'
import { LeyendaEvaluacion } from './LeyendaEvaluacion'
import { LineaTiempo } from './LineaTiempo'
import { MapaIteracion } from './MapaIteracion'
import { modeloEvaluacion } from './modeloEvaluacion'
import { TiraEvento } from './TiraEvento'
import { useReloj } from './useReloj'
import estilos from './PantallaIteracion.module.css'

interface Props { argos: DatosArgos; seia: string | null; alVolver: () => void }

export function PantallaIteracion({ argos, seia, alVolver }: Props) {
  const movil = useEsMovil()
  const nombre = argos.sesion?.proyecto.replace(/\s*\(\d+\)$/, '')
  const barra = (
    <BarraSuperior paso={5} sinRiel nombre={`Iteración de la evaluación${nombre && !movil ? `, ${nombre}` : ''}`}
      subtitulo={`Expediente ${seia ?? ''}, del EIA a la RCA`}
      acciones={<><Muestra className={estilos.muestraBarra}>{HONESTIDAD.iteracion}</Muestra><Boton onClick={alVolver}>Volver a la corrida</Boton></>}
      menuMovil={<Boton variante="fantasma" onClick={alVolver} aria-label="Volver a la corrida">Volver</Boton>} />
  )
  return (
    <div className={estilos.app}>
      {barra}
      {argos.iteracion ? <Iteracion it={argos.iteracion} argos={argos} movil={movil} />
        : <p className={estilos.espera} role={argos.error ? 'alert' : 'status'}>{argos.error ? `No se pudo leer la iteración: ${argos.error}` : 'Cargando la iteración'}</p>}
    </div>
  )
}

function Iteracion({ it, argos, movil }: { it: IteracionArgos; argos: DatosArgos; movil: boolean }) {
  const reducido = useMovimientoReducido()
  const reloj = useReloj(it.total, true)
  const [verBitacora, setVerBitacora] = useState(false)
  const cerrarBitacora = useCallback(() => { setVerBitacora(false); requestAnimationFrame(() => document.getElementById('boton-bitacora')?.focus()) }, [])
  // el estado cambia solo cuando entra un evento (cada etapa empieza con uno); el cabezal y los destellos usan t continuo.
  // Es el reductor puro desde 0: retroceder da el mismo estado que llegar ahí avanzando.
  const n = eventosHasta(it, reloj.t)
  const tEvento = n ? it.eventos[n - 1]!.t : 0
  const s = useMemo(() => estadoEn(it, tEvento), [it, tEvento])
  const { geometria: G, sesion: S } = argos
  const D = useMemo(() => (G ? derivar(G) : null), [G])
  const modelo = useMemo(() => modeloEvaluacion(s), [s])
  const grupos = useMemo(() => bitacora(it, s, S), [it, s, S])
  const animar = reloj.reproduciendo && !reducido
  const abiertas = observacionesAbiertas(s).length, resueltas = observacionesResueltas(s).length
  const ultimo = grupos.flatMap((g) => g.entradas).find((e) => e.actual) ?? null
  const etapa = it.etapas[s.etapa] ?? ''
  return (
    <main className={estilos.cuerpo} id="contenido" tabIndex={-1}>
      <section className={estilos.mapa} aria-label="Mapa de la iteración">
        {G && D ? <MapaIteracion G={G} D={D} s={{ ...s, t: reloj.t }} animar={animar} velocidad={reloj.velocidad} movil={movil} />
          : <p className={estilos.espera}>{argos.errorGeometria ? 'No se pudo leer la cartografía.' : 'Cargando la cartografía del expediente'}</p>}
      </section>
      {ultimo && <TiraEvento e={ultimo} alBitacora={() => setVerBitacora(true)} />}
      <section className={estilos.grafo} aria-label="Grafo de la evaluación">
        <GrafoArgos modelo={modelo} animar={animar} velocidad={reloj.velocidad} escalaEtiquetas={movil ? 1.3 : 1} etapa={etapa} />
        <div className={estilos.cab}>
          <span className={estilos.titulo}><b>Grafo</b>{modelo.nodos.length} nodos, {modelo.aristas.length} relaciones</span>
          <Muestra className={estilos.muestraMovil}>{HONESTIDAD.iteracionCorto}</Muestra>
        </div>
        <LeyendaEvaluacion />
      </section>
      <aside className={verBitacora ? estilos.bitacoraAbierta : estilos.bitacora} aria-label="Bitácora de la iteración">
        <Bitacora grupos={grupos} aplicados={s.aplicados} total={it.eventos.length} abiertas={abiertas} resueltas={resueltas}
          alVolver={movil && verBitacora ? cerrarBitacora : undefined} />
      </aside>
      <div className={estilos.tiempo}><LineaTiempo it={it} reloj={reloj} /></div>
      <AnuncioIteracion s={s} etapa={etapa} reproduciendo={reloj.reproduciendo} />
    </main>
  )
}
