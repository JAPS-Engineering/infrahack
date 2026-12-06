import type { EstadoCorrida as Estado } from '../../api/tipos'
import type { ModoCorrida } from './useCorrida'
import estilos from './EstadoCorrida.module.css'

const TEXTO: Record<Estado, string> = {
  preparando: 'Preparando', revisando: 'Revisando', consolidando: 'Consolidando el ICSARA', evaluando: 'Evaluando',
  terminada: 'Revisión terminada', cancelada: 'Revisión cancelada', error: 'La revisión se detuvo',
}

/** Estado escrito de la corrida en la barra superior. */
export function EstadoCorrida({ estado, motor, modo, ritmo }: { estado: Estado | null; motor: string; modo: ModoCorrida; ritmo: number | null }) {
  const vivo = estado != null && ['preparando', 'revisando', 'consolidando', 'evaluando'].includes(estado)
  return (
    <span className={estilos.estado}>
      {vivo && <i className={estilos.punto} aria-hidden="true" />}
      {estado ? `${TEXTO[estado]}${vivo ? ` con ${motor}` : ''}` : 'Conectando'}
      {modo === 'reproduccion' && <span className="sr">, reproducción{ritmo ? ` a ${ritmo}x` : ''}</span>}
    </span>
  )
}
