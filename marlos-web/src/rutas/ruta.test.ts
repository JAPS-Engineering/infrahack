import { describe, expect, it } from 'vitest'
import { escribirRuta, leerRuta } from './ruta'

describe('rutas', () => {
  it('ida y vuelta', () => {
    const r = { pantalla: 'corrida', p: 'seia-1', c: '2026-x', vista: 'icsara', h: 'h0010', ritmo: 10 } as const
    expect(leerRuta(escribirRuta(r))).toEqual(r)
    expect(leerRuta('#/p/seia-1/organismos')).toEqual({ pantalla: 'organismos', p: 'seia-1' })
    expect(leerRuta('')).toEqual({ pantalla: 'inicio' })
  })
  it('mapa e iteración son vistas de la corrida', () => {
    expect(leerRuta('#/p/seia-2161730166/c/x/mapa')).toMatchObject({ vista: 'mapa' })
    const r = { pantalla: 'corrida', p: 'a', c: 'b', vista: 'iteracion', h: null, ritmo: null } as const
    expect(leerRuta(escribirRuta(r))).toEqual(r)
  })
  it('toma ?ritmo de la dirección si el hash no trae consulta', () => {
    expect(leerRuta('#/p/a/c/b', '?ritmo=10')).toMatchObject({ vista: 'grafo', ritmo: 10, h: null })
  })
})
