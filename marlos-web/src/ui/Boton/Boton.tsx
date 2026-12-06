import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { claseBoton, type OpcionesBoton } from './claseBoton'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & OpcionesBoton

export const Boton = forwardRef<HTMLButtonElement, Props>(function Boton(
  { variante, tamano, ancho, className, type = 'button', ...resto }, ref) {
  return <button ref={ref} type={type} className={claseBoton({ variante, tamano, ancho, className })} {...resto} />
})
