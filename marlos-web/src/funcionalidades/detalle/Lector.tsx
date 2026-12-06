import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Sello } from '../../ui'
import { useDocs } from '../proyecto/contextoDocs'
import { TextoPagina } from './TextoPagina'
import { usePagina } from './usePagina'
import estilos from './Lector.module.css'

export interface Lectura { doc: string; pagina: number; cita: string | null; paginaCita: number | null }

interface Props { p: string; lectura: Lectura; alCerrar: () => void; alPagina: (n: number) => void; volver?: string }

/** Lector flotante: página por página desde /docs/{doc}/paginas/{n}, con la cita marcada. */
export function Lector({ p, lectura, alCerrar, alPagina, volver = 'Volver a problemas' }: Props) {
  const { nodo, nombre } = useDocs()
  const total = Math.max(nodo(lectura.doc)?.paginas ?? 1, 1)
  const { texto, error, cargando } = usePagina(p, lectura.doc, lectura.pagina)
  const [encontrada, setEncontrada] = useState(false)
  const cerrar = useRef<HTMLButtonElement>(null)
  const enCita = lectura.paginaCita === lectura.pagina ? lectura.cita : null
  const alUbicar = useCallback((x: boolean) => setEncontrada(x), [])
  useEffect(() => { if (!lectura.cita) cerrar.current?.focus() }, [lectura.doc, lectura.cita])

  const teclas = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); alCerrar() }
    if (e.key === 'ArrowLeft' && lectura.pagina > 1) alPagina(lectura.pagina - 1)
    if (e.key === 'ArrowRight' && lectura.pagina < total) alPagina(lectura.pagina + 1)
  }
  return (
    <section className={estilos.lector} aria-label={`Lector: ${nombre(lectura.doc)}`} onKeyDown={teclas}>
      <header className={estilos.cabeza}>
        <button ref={cerrar} type="button" className={estilos.volver} onClick={alCerrar}>{volver}</button>
        <div className={estilos.titulo}>
          <p className={estilos.rotulo}>Documento</p>
          <h2>{nombre(lectura.doc)}</h2>
        </div>
        <button type="button" className={estilos.cerrar} onClick={alCerrar} aria-label="Cerrar el lector">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" /></svg>
        </button>
        <nav className={estilos.paginas} aria-label="Páginas">
          <button type="button" disabled={lectura.pagina <= 1} onClick={() => alPagina(lectura.pagina - 1)} aria-label="Página anterior">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M9 2L4 7l5 5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
          <span aria-live="polite">pág. <b>{lectura.pagina}</b> de {total}</span>
          <button type="button" disabled={lectura.pagina >= total} onClick={() => alPagina(lectura.pagina + 1)} aria-label="Página siguiente">
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M5 2l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
          </button>
          {enCita && !cargando && !error && <Sello verificada={encontrada} texto={encontrada ? 'Cita encontrada en esta página' : 'La cita no aparece en esta página'} />}
          {!enCita && lectura.cita && lectura.paginaCita && (
            <button type="button" className={estilos.irCita} onClick={() => alPagina(lectura.paginaCita!)}>Ir a la cita, pág. {lectura.paginaCita}</button>
          )}
        </nav>
      </header>
      <div className={estilos.cuerpo}>
        {error ? <p className={estilos.error} role="alert">No se pudo leer la página: {error}</p>
          : texto == null ? <p className={estilos.cargando}>Leyendo la página…</p>
          : <TextoPagina texto={texto} cita={enCita} alUbicar={alUbicar} />}
      </div>
    </section>
  )
}
