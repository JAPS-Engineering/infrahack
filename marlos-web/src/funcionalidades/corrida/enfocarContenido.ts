/** Tras cambiar de vista con un botón que desaparece (Reproducir a 10x, Ver iteración), el foco no puede quedar en
    `body`: va al h1 de la vista nueva o, si no tiene, a su `main` (con tabindex -1, fuera del orden de tabulación). */
export function enfocarContenido(): void {
  const main = document.getElementById('contenido')
  if (!main) return
  const destino = main.querySelector<HTMLElement>('h1') ?? main
  if (!destino.hasAttribute('tabindex')) destino.setAttribute('tabindex', '-1')
  destino.focus({ preventScroll: true })
}

/** Pide el foco para la vista que viene. La pantalla puede volver a montarse (la reproducción recarga la corrida), así
    que no depende del ciclo de vida del componente: reintenta unos instantes mientras el foco siga en `body`. */
export function enfocarVistaNueva(): void {
  for (const ms of [30, 150, 400, 900, 1600]) {
    window.setTimeout(() => {
      if (!document.activeElement || document.activeElement === document.body) enfocarContenido()
    }, ms)
  }
}
