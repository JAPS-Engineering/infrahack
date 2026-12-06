/* Recorrido del grafo con flechas: el documento más cercano en esa dirección de la pantalla. */
export interface PuntoPantalla { id: string; x: number; y: number }

export function vecinoEnDireccion(desde: PuntoPantalla, puntos: PuntoPantalla[], dx: number, dy: number): string | null {
  let mejor: string | null = null, puntaje = Infinity
  for (const p of puntos) {
    if (p.id === desde.id) continue
    const vx = p.x - desde.x, vy = p.y - desde.y
    const d = Math.hypot(vx, vy)
    if (d < 1) continue
    const coseno = (vx * dx + vy * dy) / d
    if (coseno < 0.35) continue
    const s = d * (2 - coseno)
    if (s < puntaje) { puntaje = s; mejor = p.id }
  }
  return mejor
}

export function masCercanoAlCentro(puntos: PuntoPantalla[], cx: number, cy: number): string | null {
  let mejor: string | null = null, d = Infinity
  for (const p of puntos) {
    const q = Math.hypot(p.x - cx, p.y - cy)
    if (q < d) { d = q; mejor = p.id }
  }
  return mejor
}
