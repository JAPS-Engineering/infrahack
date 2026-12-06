import { expect, it } from 'vitest'
import { masCercanoAlCentro, vecinoEnDireccion } from './teclado'

it('elige el vecino en la dirección de la flecha', () => {
  const pts = [{ id: 'a', x: 0, y: 0 }, { id: 'der', x: 100, y: 5 }, { id: 'abajo', x: 0, y: 80 }, { id: 'lejos', x: 400, y: 0 }]
  expect(vecinoEnDireccion(pts[0]!, pts, 1, 0)).toBe('der')
  expect(vecinoEnDireccion(pts[0]!, pts, 0, 1)).toBe('abajo')
  expect(vecinoEnDireccion(pts[0]!, pts, -1, 0)).toBeNull()
  expect(masCercanoAlCentro(pts, 390, 10)).toBe('lejos')
})
