import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import estilos from './Dialogo.module.css'

interface Props { abierto: boolean; titulo: string; children: ReactNode; acciones: ReactNode; alCerrar: () => void }

/** <dialog> nativo con showModal: foco atrapado, Esc, fondo inerte; el navegador devuelve el foco al disparador. */
export function Dialogo({ abierto, titulo, children, acciones, alCerrar }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (abierto && !d.open) d.showModal()
    if (!abierto && d.open) d.close()
  }, [abierto])
  return createPortal(
    <dialog ref={ref} className={estilos.dialogo} aria-labelledby="dialogo-titulo" onClose={alCerrar} onCancel={alCerrar}>
      <h2 id="dialogo-titulo" className={estilos.titulo}>{titulo}</h2>
      <div className={estilos.cuerpo}>{children}</div>
      <div className={estilos.acciones}>{acciones}</div>
    </dialog>,
    document.body,
  )
}
