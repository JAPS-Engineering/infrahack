/* Monta la escena una vez por proyecto y le pasa los documentos y relaciones nuevos. */
import { useEffect, useRef, useState, type RefObject } from 'react'
import type { EnlaceApi, NodoApi } from '../../api/tipos'
import { useMovimientoReducido } from '../../movimiento/useMovimientoReducido'
import { alCambiarTema } from '../../ui/tema'
import { EscenaGrafo } from './EscenaGrafo'

interface Opciones { proyecto: string; nodos: NodoApi[]; enlaces: EnlaceApi[]; animar: boolean; alElegirDoc: (doc: string) => void }

export function useEscenaGrafo(contenedor: RefObject<HTMLDivElement>, o: Opciones): { escena: EscenaGrafo | null; oculto: boolean } {
  const reducido = useMovimientoReducido()
  const [escena, setEscena] = useState<EscenaGrafo | null>(null)
  const [oculto, setOculto] = useState(false)
  const elegir = useRef(o.alElegirDoc)
  elegir.current = o.alElegirDoc
  const agregados = useRef({ nodos: 0, enlaces: 0 })

  useEffect(() => {
    const el = contenedor.current
    if (!el) return
    const e = new EscenaGrafo({ proyecto: o.proyecto, reducido, alElegirDoc: (d) => elegir.current(d) })
    e.montar(el)
    agregados.current = { nodos: 0, enlaces: 0 }
    setEscena(e)
    // sistema o botón de tema: la paleta del canvas se relee y el próximo cuadro ya sale con los colores nuevos
    const soltarTema = alCambiarTema(() => e.refrescarPaleta())
    return () => { soltarTema(); e.destruir(); setEscena(null) }
  }, [contenedor, o.proyecto, reducido])

  useEffect(() => {
    if (!escena) return
    const nuevosNodos = o.nodos.slice(agregados.current.nodos)
    const nuevosEnlaces = o.enlaces.slice(agregados.current.enlaces)
    if (!nuevosNodos.length && !nuevosEnlaces.length) return
    escena.agregar(nuevosNodos, nuevosEnlaces, o.animar)
    agregados.current = { nodos: o.nodos.length, enlaces: o.enlaces.length }
  }, [escena, o.nodos, o.enlaces, o.animar])

  // la escena se pausa sola con la pestaña oculta o el grafo fuera de la vista (pestañas en 390)
  useEffect(() => {
    const el = contenedor.current
    if (!escena || !el) return
    let visible = true
    const aplicar = () => setOculto(document.hidden || !visible)
    const io = new IntersectionObserver(([x]) => { visible = !!x?.isIntersecting; aplicar() })
    io.observe(el)
    document.addEventListener('visibilitychange', aplicar)
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', aplicar) }
  }, [escena, contenedor])

  return { escena, oculto }
}
