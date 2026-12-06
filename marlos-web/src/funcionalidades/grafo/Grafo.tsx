import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { EnlaceApi, NodoApi, Verbo } from '../../api/tipos'
import { CAPAS_INICIALES } from './agrupacion'
import { alternarCapa, ContextoCapas } from './capas'
import type { EscenaGrafo } from './EscenaGrafo'
import { ControlesGrafo } from './ControlesGrafo'
import { masCercanoAlCentro, vecinoEnDireccion } from './teclado'
import { useEscenaGrafo } from './useEscenaGrafo'
import estilos from './Grafo.module.css'

interface Props {
  proyecto: string
  nodos: NodoApi[]
  enlaces: EnlaceApi[]
  animar: boolean
  resaltado?: string | null
  modoRevision?: boolean
  recientes?: boolean
  problemasPorDoc?: Map<string, number>
  alElegirDoc: (doc: string) => void
  alEscena?: (e: EscenaGrafo | null) => void
  tapadoDerecha?: number
  children?: ReactNode
}

const FLECHAS: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

/** Grafo del EIA en canvas (force-graph). Enfocable: flechas, Enter, Esc, + y -, 0. */
export function Grafo(p: Props) {
  const lienzo = useRef<HTMLDivElement>(null)
  const { escena, oculto } = useEscenaGrafo(lienzo, { proyecto: p.proyecto, nodos: p.nodos, enlaces: p.enlaces, animar: p.animar, alElegirDoc: p.alElegirDoc })
  const [pausa, setPausa] = useState(false)
  const [anuncio, setAnuncio] = useState('')
  const [capas, setCapas] = useState<ReadonlySet<Verbo>>(CAPAS_INICIALES)
  const alternar = useCallback((v: Verbo) => setCapas((c) => alternarCapa(c, v)), [])
  const control = useMemo(() => ({ capas, alternar }), [capas, alternar])
  const { alEscena } = p

  useEffect(() => { alEscena?.(escena) }, [escena, alEscena])
  useEffect(() => { escena?.pausar(pausa || oculto) }, [escena, pausa, oculto])
  useEffect(() => { if (escena) escena.modoRevision = !!p.modoRevision }, [escena, p.modoRevision])
  useEffect(() => { if (escena) escena.recientes = !!p.recientes }, [escena, p.recientes])
  useEffect(() => { escena?.fijarCapas(capas) }, [escena, capas])
  useEffect(() => {
    if (!escena) return
    escena.resaltar(p.resaltado ?? null)
    if (p.resaltado) escena.centrarEn(p.resaltado, 0.85, p.tapadoDerecha ?? 0)
  }, [escena, p.resaltado, p.tapadoDerecha])

  const anunciar = (id: string) => {
    const n = escena?.nodo(id)
    if (!n || !escena) return
    const rel = escena.relaciones(id).length
    const prob = p.problemasPorDoc?.get(id) ?? 0
    const pags = n.virtual ? `capítulo en ${n.partes?.length ?? 0} partes, Enter acerca sus partes`
      : n.faltante ? 'citado y no entregado' : `${n.paginas} ${n.paginas === 1 ? 'página' : 'páginas'}`
    setAnuncio(`${n.nombre}, ${pags}, ${rel} ${rel === 1 ? 'relación' : 'relaciones'}${prob ? `, ${prob} ${prob === 1 ? 'problema' : 'problemas'}` : ''}`)
  }

  const alTeclado = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!escena) return
    const puntos = escena.todos().map((n) => ({ id: n.id, ...escena.aPantalla(n) }))
    const flecha = FLECHAS[e.key]
    if (flecha) {
      e.preventDefault()
      const desde = puntos.find((q) => q.id === escena.foco)
      const el = lienzo.current
      const sig = desde ? vecinoEnDireccion(desde, puntos, flecha[0], flecha[1])
        : masCercanoAlCentro(puntos, (el?.clientWidth ?? 0) / 2, (el?.clientHeight ?? 0) / 2)
      if (sig) { escena.foco = sig; anunciar(sig) }
    } else if (e.key === 'Enter' && escena.foco) {
      e.preventDefault(); escena.elegir(escena.foco)
    } else if (e.key === 'Escape') {
      escena.foco = null; escena.encuadrar(); setAnuncio('Encuadre general')
    } else if (e.key === '+' || e.key === '=') escena.acercar(1.3)
    else if (e.key === '-') escena.acercar(1 / 1.3)
    else if (e.key === '0') escena.encuadrar()
  }

  return (
    <div className={estilos.grafo}>
      <div ref={lienzo} className={estilos.lienzo} tabIndex={0} role="application" aria-label="Grafo del EIA"
        aria-describedby="grafo-ayuda" onKeyDown={alTeclado} onBlur={() => { if (escena) escena.foco = null }} />
      <p id="grafo-ayuda" className="sr">Flechas recorren los documentos por cercanía, Enter abre el documento en el lector,
        Esc vuelve al encuadre general, más y menos hacen zoom, cero encuadra todo.</p>
      <p className="sr" aria-live="polite">{anuncio}</p>
      <ContextoCapas.Provider value={control}>{p.children}</ContextoCapas.Provider>
      <ControlesGrafo pausa={pausa} alPausa={() => setPausa((x) => !x)} alAcercar={() => escena?.acercar(1.3)}
        alAlejar={() => escena?.acercar(1 / 1.3)} alEncuadrar={() => escena?.encuadrar()} />
    </div>
  )
}
