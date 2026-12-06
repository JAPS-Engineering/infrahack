import type { Conexion } from '../../api/useEventos'
import { Franja } from '../../cascara/Franja'
import { Boton } from '../../ui'
import type { ModoCorrida } from './useCorrida'
import estilos from './FranjaCorrida.module.css'

interface Props { conexion: Conexion; modo: ModoCorrida; ritmo: number | null; final: boolean; fugas: { agente: string; ruta: string }[]; alVerFinal: () => void }

/** Avisos bajo la barra: conexión perdida, modo reproducción, fuga sospechosa. */
export function FranjaCorrida({ conexion, modo, ritmo, final, fugas, alVerFinal }: Props) {
  if (conexion === 'perdida') return <Franja>Sin conexión con el servidor; reintentando. Al volver retoma desde el último evento, sin duplicar.</Franja>
  if (fugas.length) return <Franja tono="faltante">Un agente intentó leer fuera de su carpeta ({fugas[fugas.length - 1]!.ruta}). Sus problemas quedan marcados.</Franja>
  if (modo === 'reproduccion') {
    return (
      <Franja>
        <span>Reproducción{ritmo ? ` a ${ritmo}x` : ''}<span className={estilos.largo}> de una corrida grabada: los eventos llegan del registro con su ritmo original acelerado</span>.{final ? ' Terminó.' : ''}</span>
        <Boton variante="enlace" onClick={alVerFinal}>Ver el resultado final</Boton>
      </Franja>
    )
  }
  return null
}
