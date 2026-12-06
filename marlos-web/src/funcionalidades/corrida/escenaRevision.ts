/* Lleva los eventos de la corrida a la escena del grafo: burbujas, lectura y destellos. */
import type { EventoCorrida } from '../../api/tipos'
import { fichaOrganismo, letraGrupo } from '../../dominio/organismos'
import { numeroHallazgo } from '../../dominio/revision'
import type { EscenaGrafo } from '../grafo/EscenaGrafo'

export function aplicarEnEscena(escena: EscenaGrafo, lote: EventoCorrida[], conLetra: (entidad: string) => boolean): void {
  const ahora = performance.now()
  const k = escena.zoomActual()
  const b = escena.burbujas
  for (const e of lote) {
    switch (e.tipo) {
      case 'agente_aparece': {
        const f = fichaOrganismo(e.datos.entidad)
        b.aparece(e.datos.agente, f.token, f.sigla, conLetra(e.datos.entidad) ? letraGrupo(e.datos.grupo) : null, e.datos.docs, ahora, k)
        break
      }
      case 'agente_lee': b.lee(e.datos.agente, e.datos.doc, e.datos.pag_ini, ahora, k); break
      case 'agente_busca': b.busca(e.datos.agente, ahora); break
      case 'agente_termina': b.termina(e.datos.agente, ahora); break
      case 'hallazgo': {
        const cita = e.datos.citas.find((x) => x.verificada && x.doc)
        if (cita?.doc) b.destello(cita.doc, numeroHallazgo(e.datos), ahora)
        break
      }
      case 'corrida_estado':
        if (e.datos.estado === 'cancelada' || e.datos.estado === 'error') b.limpiar()
        break
      default:
    }
  }
}
