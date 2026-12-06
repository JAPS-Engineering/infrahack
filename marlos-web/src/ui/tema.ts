/* Tema claro u oscuro: lógica pura y suscripción. tokens.css aplica los colores; aquí solo se decide cuál. */
export type Tema = 'claro' | 'oscuro'

/** Clave en localStorage; el script de index.html la lee antes de pintar. */
export const CLAVE_TEMA = 'marlos:tema'
/** Evento de window al cambiar el tema por elección: los canvas releen la paleta. */
export const EVENTO_TEMA = 'marlos:tema'
export const CONSULTA_OSCURO = '(prefers-color-scheme: dark)'

export const esTema = (x: unknown): x is Tema => x === 'claro' || x === 'oscuro'
export const alternarTema = (t: Tema): Tema => (t === 'claro' ? 'oscuro' : 'claro')

type Lector = Pick<Storage, 'getItem'>
type Escritor = Pick<Storage, 'setItem'>

export function leerGuardado(almacen: Lector | null | undefined): Tema | null {
  try {
    const t = almacen?.getItem(CLAVE_TEMA)
    return esTema(t) ? t : null
  } catch {
    return null
  }
}

export function guardarTema(almacen: Escritor | null | undefined, tema: Tema): void {
  try { almacen?.setItem(CLAVE_TEMA, tema) } catch { /* sin almacenamiento: el tema dura la sesión */ }
}

/**
 * Tema al cargar. `fijado` es el data-tema que ya trae el documento (script de index.html o ?tema=). Si nada lo fija,
 * manda el sistema y `elegido` queda en falso: el tema sigue los cambios del sistema.
 */
export function temaInicial(fijado: string | null | undefined, guardado: Tema | null, sistemaOscuro: boolean): { tema: Tema; elegido: boolean } {
  if (esTema(fijado)) return { tema: fijado, elegido: true }
  if (guardado) return { tema: guardado, elegido: true }
  return { tema: sistemaOscuro ? 'oscuro' : 'claro', elegido: false }
}

export function almacenLocal(): Storage | null {
  try { return window.localStorage } catch { return null }
}

/** Avisa cuando cambia el tema, por elección o por el sistema. Devuelve la función que cancela. */
export function alCambiarTema(cb: () => void): () => void {
  const mq = window.matchMedia(CONSULTA_OSCURO)
  mq.addEventListener('change', cb)
  window.addEventListener(EVENTO_TEMA, cb)
  return () => { mq.removeEventListener('change', cb); window.removeEventListener(EVENTO_TEMA, cb) }
}
