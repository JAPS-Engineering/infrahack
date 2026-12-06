import { useMemo } from 'react'
import type { Corrida, GrafoApi, Proyecto } from '../../api/tipos'
import type { EstadoRevision, ResumenAgentes } from '../../dominio/revision'
import type { VistaCorrida } from '../../rutas/ruta'
import type { Hallazgo } from '../../api/tipos'
import { VistaComparacion } from '../comparacion/VistaComparacion'
import { Lector } from '../detalle/Lector'
import { EstadoFlotante } from '../grafo/EstadoFlotante'
import type { EscenaGrafo } from '../grafo/EscenaGrafo'
import { Grafo } from '../grafo/Grafo'
import { LeyendaGrafo } from '../grafo/LeyendaGrafo'
import { HojaIcsara } from '../icsara/HojaIcsara'
import type { DatosArgos } from '../mapa/useArgos'
import type { VistaMapaEstado } from '../mapa/useVistaMapa'
import { VistaMapa } from '../mapa/VistaMapa'
import { UltimoProblema } from './UltimoProblema'
import type { ModoCorrida } from './useCorrida'
import type { UsoLectura } from './useLectura'

interface Props {
  vista: VistaCorrida; p: string; c: string; grafo: GrafoApi | null; estado: EstadoRevision; resumen: ResumenAgentes
  activo: Hallazgo | null; final: boolean; modo: ModoCorrida; proyecto: Proyecto; corrida: Corrida | null; lectura: UsoLectura
  alEscena: (e: EscenaGrafo | null) => void; alCerrarLector: () => void; alVerProblemas: () => void; alComparacion: (v: VistaCorrida) => void
  orgElegido: string | null; alElegirOrg: (e: string) => void
  argos: DatosArgos; mapa: VistaMapaEstado
}

export function CentroCorrida(p: Props) {
  const docActivo = p.activo?.citas.find((x) => x.verificada && x.doc)?.doc ?? p.lectura.actual?.doc ?? null
  const porDoc = useMemo(() => {
    const m = new Map<string, number>()
    for (const h of p.estado.hallazgos) for (const c of h.citas) if (c.verificada && c.doc) m.set(c.doc, (m.get(c.doc) ?? 0) + 1)
    return m
  }, [p.estado.hallazgos])
  if (p.vista === 'mapa' && p.proyecto.argos) return <VistaMapa datos={p.argos} mapa={p.mapa} alVerProblemas={p.alVerProblemas} />
  if (p.vista === 'icsara') return <HojaIcsara p={p.p} c={p.c} proyecto={p.proyecto} estado={p.estado} final={p.final} alComparacion={() => p.alComparacion('comparacion')} />
  if (p.vista === 'comparacion') return <VistaComparacion p={p.p} c={p.c} proyecto={p.proyecto} corrida={p.corrida} elegido={p.orgElegido} alElegir={p.alElegirOrg} alIcsara={() => p.alComparacion('icsara')} />
  const ultimo = p.estado.hallazgos[p.estado.hallazgos.length - 1]
  return (
    <>
      {p.grafo && (
        <Grafo proyecto={p.p} nodos={p.grafo.nodes} enlaces={p.grafo.links} animar={false} modoRevision resaltado={p.lectura.actual ? docActivo : null}
          problemasPorDoc={porDoc} alElegirDoc={p.lectura.abrirDoc} alEscena={p.alEscena} tapadoDerecha={p.lectura.actual ? 480 : 0}>
          <EstadoFlotante etiqueta="Estado de los agentes">
            {p.final ? <b>{p.estado.estado === 'terminada' ? 'Revisión terminada' : 'Revisión detenida'}, {p.estado.hallazgos.length} problemas</b>
              : <><b>{p.resumen.leyendo} leyendo</b><span>{p.resumen.terminaron} terminaron</span><span>{p.resumen.enCola} en cola</span></>}
          </EstadoFlotante>
          <LeyendaGrafo abiertaAlInicio={false} conAgentes />
        </Grafo>
      )}
      {p.lectura.actual && <Lector p={p.p} lectura={p.lectura.actual} alCerrar={p.alCerrarLector} alPagina={p.lectura.irPagina} />}
      {ultimo && <UltimoProblema h={ultimo} total={p.estado.hallazgos.length} alAbrir={p.alVerProblemas} />}
    </>
  )
}
