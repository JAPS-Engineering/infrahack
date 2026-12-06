import type { Agente } from '../../dominio/revision'
import { nombreEntidad } from '../../dominio/organismos'
import { useDocs } from '../proyecto/contextoDocs'

/** Barra derecha antes del primer problema: qué lee cada agente. */
export function VacioRevision({ agentes, final }: { agentes: Agente[]; final: boolean }) {
  const { nombre } = useDocs()
  if (final) return <p>Esta revisión terminó sin problemas registrados.</p>
  return (
    <>
      <p>Los agentes están leyendo. Los problemas aparecen aquí apenas alguno encuentra uno.</p>
      <ul>
        {agentes.filter((a) => a.doc).map((a) => <li key={a.id}><b>{nombreEntidad(a.entidad)}</b> lee {nombre(a.doc)}{a.pagIni ? `, pág. ${a.pagIni}` : ''}</li>)}
      </ul>
    </>
  )
}
