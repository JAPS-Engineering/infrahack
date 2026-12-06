import estilos from './LeyendaEvaluacion.module.css'

const m = (contenido: JSX.Element, ancho = 18) => <svg width={ancho} height="14" viewBox={`0 0 ${ancho} 14`} aria-hidden="true">{contenido}</svg>

/** Leyenda del grafo de la evaluación: seis tipos de nodo y los dos estados de una observación. */
export function LeyendaEvaluacion() {
  return (
    <div className={estilos.leyenda} aria-label="Leyenda del grafo de la evaluación" role="group">
      <span>{m(<circle cx="9" cy="7" r="6" fill="var(--tinta)" />)}Documento</span>
      <span>{m(<rect x="3" y="1" width="12" height="12" rx="2" fill="var(--superficie)" stroke="var(--tinta)" strokeWidth="1.4" />)}Anexo u oficio</span>
      <span>{m(<path d="M9 1l6 6-6 6-6-6z" fill="var(--tinta)" />)}Obra</span>
      <span>{m(<circle cx="9" cy="7" r="6" fill="var(--m-bosque-fondo)" stroke="var(--m-bosque)" strokeWidth="1.4" />)}Línea de base</span>
      <span>{m(<rect x="4" y="2" width="10" height="10" rx="1" fill="var(--tinta-3)" />)}Norma</span>
      <span>{m(<rect x="1" y="3" width="16" height="8" fill="none" stroke="var(--tinta-2)" strokeWidth="1.2" strokeDasharray="1.5 1.5" />)}Compromiso</span>
      <span>{m(<line x1="1" y1="7" x2="25" y2="7" stroke="var(--hallazgo)" strokeWidth="1.6" />, 26)}Observación abierta</span>
      <span>{m(<line x1="1" y1="7" x2="25" y2="7" stroke="var(--verificada)" strokeWidth="1.6" strokeDasharray="5 3" />, 26)}Resuelta</span>
    </div>
  )
}
