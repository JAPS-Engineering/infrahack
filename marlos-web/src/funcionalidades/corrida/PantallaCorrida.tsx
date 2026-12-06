import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { EventoCorrida, Hallazgo } from '../../api/tipos'
import { BarraSuperior } from '../../cascara/BarraSuperior'
import { Cascara } from '../../cascara/Cascara'
import { PestanasCentro } from '../../cascara/PestanasCentro'
import { PestanasMovil } from '../../cascara/PestanasMovil'
import { esFinal, resumenAgentes } from '../../dominio/revision'
import type { Ruta, VistaCorrida } from '../../rutas/ruta'
import type { Navegar } from '../../rutas/tipos'
import type { EscenaGrafo } from '../grafo/EscenaGrafo'
import { ProveedorDocs } from '../proyecto/ContextoDocs'
import { PantallaEspera } from '../proyecto/PantallaEspera'
import { useProyecto } from '../proyecto/useProyecto'
import { BarraProblemas } from '../revision/BarraProblemas'
import { DetalleOrganismo } from '../comparacion/DetalleOrganismo'
import { PantallaIteracion } from '../iteracion/PantallaIteracion'
import { HallazgosMapa } from '../mapa/HallazgosMapa'
import { IzqMapa } from '../mapa/IzqMapa'
import { useArgos } from '../mapa/useArgos'
import { useVistaMapa } from '../mapa/useVistaMapa'
import { Boton } from '../../ui'
import { AccionesCorrida } from './AccionesCorrida'
import { CentroCorrida } from './CentroCorrida'
import { IzquierdaCorrida } from './IzquierdaCorrida'
import { enfocarVistaNueva } from './enfocarContenido'
import { aplicarEnEscena } from './escenaRevision'
import { EstadoCorrida } from './EstadoCorrida'
import { FranjaCorrida } from './FranjaCorrida'
import { useCorrida } from './useCorrida'
import { useLectura } from './useLectura'
import { VacioRevision } from './VacioRevision'

type RutaCorrida = Extract<Ruta, { pantalla: 'corrida' }>

/** Momentos 4 a 7: revisión en vivo, detalle de un problema, ICSARA y comparación. */
export function PantallaCorrida({ ruta, navegar }: { ruta: RutaCorrida; navegar: Navegar }) {
  const { p, c, vista, h } = ruta
  const { proyecto, grafo, error: errorProyecto } = useProyecto(p)
  const escena = useRef<EscenaGrafo | null>(null)
  const pendientes = useRef<EventoCorrida[]>([])
  const llegadas = useRef(new Map<string, number>())
  const [movilProblemas, setMovilProblemas] = useState(false)
  const [orgElegido, setOrgElegido] = useState<string | null>(null)
  const conLetraRef = useRef<(e: string) => boolean>(() => false)

  const alLoteEscena = useCallback((lote: EventoCorrida[], animar: boolean) => {
    const ahora = performance.now()
    for (const e of lote) if (e.tipo === 'hallazgo' && animar) llegadas.current.set(e.datos.id, ahora)
    if (!animar) return
    if (escena.current) aplicarEnEscena(escena.current, lote, conLetraRef.current)
    else pendientes.current.push(...lote)
  }, [])
  const datos = useCorrida(p, c, ruta.ritmo, alLoteEscena)
  const { estado, corrida, modo } = datos
  const resumen = resumenAgentes(estado)
  const porOrg = useMemo(() => {
    const m = new Map<string, number>()
    for (const id of estado.ordenAgentes) { const e = estado.agentes[id]!.entidad; m.set(e, (m.get(e) ?? 0) + 1) }
    return m
  }, [estado.ordenAgentes, estado.agentes])
  conLetraRef.current = (e: string) => (porOrg.get(e) ?? 0) > 1 || (estado.totalAgentes ?? 0) > (estado.organismos.length || 99)

  const alEscena = useCallback((e: EscenaGrafo | null) => {
    escena.current = e
    if (e && pendientes.current.length) { aplicarEnEscena(e, pendientes.current, conLetraRef.current); pendientes.current = [] }
  }, [])

  const activo = h ? estado.hallazgos.find((x) => x.id === h) ?? null : null
  const lectura = useLectura(activo)
  const ir = useCallback((cambio: Partial<RutaCorrida>, reemplazar = false) => navegar({ ...ruta, ...cambio }, { reemplazar }), [navegar, ruta])
  const conArgos = !!proyecto?.argos
  const argos = useArgos(p, conArgos && (vista === 'mapa' || vista === 'iteracion'), vista === 'iteracion')
  const mapa = useVistaMapa(argos)
  // Mapa e Iteración no existen sin datos de Argos: la ruta cae al Grafo
  const sinArgos = !!proyecto && !conArgos && (vista === 'mapa' || vista === 'iteracion')
  useEffect(() => { if (sinArgos) ir({ vista: 'grafo' }, true) }, [sinArgos, ir])
  // al cambiar de vista con un botón que se va, el foco pasa a la vista nueva (no a body)
  const irEnfocando = useCallback((cambio: Partial<RutaCorrida>) => { ir(cambio); enfocarVistaNueva() }, [ir])
  const abrir = useCallback((x: Hallazgo, cita?: number) => {
    ir({ vista: 'grafo', h: x.id }); lectura.abrirCita(x, cita ?? null); setMovilProblemas(false)
  }, [ir, lectura])

  if (!proyecto) return <PantallaEspera error={errorProyecto ?? datos.error} paso={4} />
  if (vista === 'iteracion' && conArgos) return <PantallaIteracion argos={argos} seia={proyecto.seia_id} alVolver={() => irEnfocando({ vista: 'mapa' })} />
  const final = esFinal(estado.estado)
  const ciego = !!(corrida?.ciego ?? proyecto.ciego)
  const nombreMotor = (estado.motor ?? corrida?.motor ?? 'motor').replace('claude', 'Claude').replace('codex', 'Codex')
  const paso = vista === 'comparacion' ? 6 : vista === 'icsara' || final ? 5 : 4
  const nIcsara = Object.values(estado.icsara.porCapitulo).reduce((a, b) => a + b, 0)
  const pestanas = [
    { vista: 'grafo' as VistaCorrida, nombre: 'Grafo' },
    ...(conArgos ? [{ vista: 'mapa' as VistaCorrida, nombre: 'Mapa' }] : []),
    { vista: 'icsara' as VistaCorrida, nombre: 'ICSARA', cuenta: nIcsara },
    { vista: 'comparacion' as VistaCorrida, nombre: 'Comparación',
      deshabilitada: !ciego ? 'Solo para proyectos a ciegas: no hay oficios reales con que comparar.'
        : estado.estado !== 'terminada' ? 'Se habilita al terminar una revisión a ciegas.' : undefined },
  ]
  const pestanaMovil = movilProblemas ? 'problemas' : vista === 'grafo' || vista === 'mapa' ? vista : 'icsara'
  const enMapa = vista === 'mapa' && conArgos

  const verIteracion = enMapa && <Boton onClick={() => irEnfocando({ vista: 'iteracion', h: null })}>Ver iteración</Boton>

  return (
    <ProveedorDocs nodos={grafo?.nodes ?? []}>
      <Cascara
        barra={<BarraSuperior paso={paso} nombre={proyecto.nombre} subtitulo={`Expediente ${proyecto.seia_id ?? 'subido'}${ciego ? ', a ciegas' : ''}${enMapa ? ', con mapa de muestra' : ''}`}
          estado={<EstadoCorrida estado={estado.estado} motor={nombreMotor} modo={modo} ritmo={ruta.ritmo} />}
          menuMovil={verIteracion} acciones={enMapa ? verIteracion
            : <AccionesCorrida p={p} c={c} estado={estado.estado} modo={modo} alReproducir={() => irEnfocando({ ritmo: 10, h: null })} />} />}
        franja={<FranjaCorrida conexion={datos.conexion} modo={modo} ritmo={ruta.ritmo} final={final} fugas={estado.fugas}
          alVerFinal={() => ir({ ritmo: null })} />}
        movil={h && lectura.actual ? 'centro' : movilProblemas ? 'der' : 'centro'}
        etiquetaIzq={enMapa ? 'Proyecto y capas' : 'Proyecto y agentes'} etiquetaDer={enMapa ? 'Hallazgos del mapa' : 'Problemas'}
        izquierda={enMapa ? <IzqMapa proyecto={proyecto} G={argos.geometria} mapa={mapa} /> : <IzquierdaCorrida vista={vista} proyecto={proyecto} estado={estado} resumen={resumen} activo={activo}
          conLetra={conLetraRef.current} nombreMotor={nombreMotor} p={p} c={c} corrida={corrida}
          enlaces={grafo?.links ?? []} alAbrirCita={(x, i) => lectura.abrirCita(x, i)} />}
        centro={
          <>
            <PestanasCentro pestanas={pestanas} actual={vista} alElegir={(v) => ir({ vista: v, h: v === 'grafo' ? h : null })} />
            <CentroCorrida vista={vista} p={p} c={c} grafo={grafo} estado={estado} resumen={resumen} activo={activo} final={final}
              modo={modo} proyecto={proyecto} corrida={corrida} lectura={lectura} alEscena={alEscena}
              alCerrarLector={() => { lectura.cerrar(); setMovilProblemas(true); if (h) ir({ h: null }) }}
              alVerProblemas={() => setMovilProblemas(true)} alComparacion={(v) => ir({ vista: v })}
              orgElegido={orgElegido ?? corrida?.organismos[0] ?? null} alElegirOrg={setOrgElegido} argos={argos} mapa={mapa} />
          </>
        }
        derecha={enMapa ? <HallazgosMapa mapa={mapa} cargando={!argos.sesion} midiendo={!argos.geometria} /> : vista === 'comparacion' ? <DetalleOrganismo p={p} c={c} entidad={orgElegido ?? corrida?.organismos[0] ?? null} motor={nombreMotor} /> : (
          <BarraProblemas hallazgos={estado.hallazgos} activo={h} llegadas={llegadas.current} animar={modo !== 'estatico'}
            sinCitas={vista === 'icsara'} alAbrir={abrir}
            vacio={<VacioRevision agentes={estado.ordenAgentes.map((id) => estado.agentes[id]!)} final={final} />} />
        )}
        pestanasMovil={<PestanasMovil actual={pestanaMovil} problemas={estado.hallazgos.length} conMapa={conArgos}
          alElegir={(t) => {
            setMovilProblemas(t === 'problemas')
            if (t === 'problemas') { if (enMapa) ir({ vista: 'grafo', h: null }) } else ir({ vista: t, h: null })
          }} />} />
    </ProveedorDocs>
  )
}
