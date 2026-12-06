import { clases } from '../clases'
import estilos from './Sello.module.css'

/** Sello de cita: ícono más texto, nunca solo color. */
export function Sello({ verificada, texto }: { verificada: boolean; texto?: string }) {
  return (
    <span className={clases(estilos.sello, verificada ? estilos.ok : estilos.no)}>
      {verificada ? (
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M4.8 8.3l2.2 2.1 4.2-4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeDasharray="3 2" /><path d="M8 4.5v4.2M8 11.2v.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      )}
      {texto ?? (verificada ? 'Cita verificada' : 'Sin verificar')}
    </span>
  )
}
