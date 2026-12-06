import type { Corrida, EnlaceApi, Hallazgo, Proyecto } from '../../api/tipos'
import type { EstadoRevision, ResumenAgentes } from '../../dominio/revision'
import type { VistaCorrida } from '../../rutas/ruta'
import { IzqComparacion } from '../comparacion/IzqComparacion'
import { FichaDetalle } from '../detalle/FichaDetalle'
import { IndiceIcsara } from '../icsara/IndiceIcsara'
import { IzqRevision } from './IzqRevision'

interface Props {
  vista: VistaCorrida; proyecto: Proyecto; estado: EstadoRevision; resumen: ResumenAgentes; activo: Hallazgo | null
  conLetra: (e: string) => boolean; nombreMotor: string; p: string; c: string; corrida: Corrida | null
  enlaces: EnlaceApi[]; alAbrirCita: (h: Hallazgo, i: number) => void
}

export function IzquierdaCorrida(p: Props) {
  if (p.vista === 'icsara') return <IndiceIcsara estado={p.estado} />
  if (p.vista === 'comparacion') return <IzqComparacion corrida={p.corrida} estado={p.estado} nombreMotor={p.nombreMotor} proyecto={p.proyecto} />
  if (p.activo) { const h = p.activo; return <FichaDetalle h={h} enlaces={p.enlaces} motor={p.nombreMotor} alAbrirCita={(i) => p.alAbrirCita(h, i)} /> }
  return <IzqRevision proyecto={p.proyecto} estado={p.estado} resumen={p.resumen} conLetra={p.conLetra} nombreMotor={p.nombreMotor} />
}
