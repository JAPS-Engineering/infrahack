import { describe, expect, it } from 'vitest'
import type { GeometriaArgos, SesionArgos } from '../../api/tiposArgos'
import datos from '../../dominio/__fixtures__/sesion-penco.json'
import { hallazgosMapa, principal } from './hallazgos'
import { limpiar } from './redaccion'

const S = datos as unknown as SesionArgos
const R = { tramo: 247, newc: 0 } as GeometriaArgos['R']
const G = { R } as GeometriaArgos

describe('hallazgos del mapa (sesion.json real de Argos)', () => {
  const H = hallazgosMapa(S, G)

  it('reparte por versión sin las observaciones del ICSARA simulado', () => {
    expect(H[0].map((h) => h.id).sort()).toEqual(['x1', 'x2', 'x3', 'x4', 'x5', 'x6'])
    expect(H[1]).toHaveLength(6)
    expect(H[2].every((h) => h.version === 2)).toBe(true)
  })

  it('en la Adenda 1, el camino 10 a 14,1 m va primero, con su cita del Cap. 1 y la reparación de Argos', () => {
    const h = principal(H[1])!
    expect(h.id).toBe('x26')
    expect(h.medida).toMatchObject({ cifra: '14,1 m', referencia: 'de 30 m exigidos', cumple: false })
    expect(h.cita?.donde).toBe('EIA Cap. 1 Descripción del proyecto, pág. 91')
    expect(h.propuesta?.texto).toBe('Mover un tramo de 247 m del camino 10, como máximo 17,4 m (vértices V2 y V3). Queda a 31,1 m del bosque y no cruza cauces nuevos.')
    expect(h.propuesta?.verEnPropuesta).toBe('x31')
  })

  it('los resueltos van al final y dicen dónde se resolvieron', () => {
    const ult = H[1][H[1].length - 1]!
    expect(ult.abierto).toBe(false)
    expect(ult.nota).toBe('Resuelto en la Adenda 1')
    expect(ult.medida?.cumple).toBe(true)
  })

  it('cita del oficio de CONAF con su folio', () => {
    expect(H[1].find((h) => h.id === 'x30')?.cita?.donde).toBe('CONAF, ORD. 18-EA/2025, pág. 3')
  })

  it('hallazgos sin objeto en el mapa y DGA ilustrativo', () => {
    expect(H[0].find((h) => h.id === 'x6')?.enMapa).toBe(false)
    const dga = H[2].find((h) => h.servicio === 'DGA')!
    expect(dga.ilustrativo).toBe(true)
    expect(dga.texto).not.toMatch(/permisos|Ilustrativo/)
  })

  it('redacción sin flechas, con tildes y nombres', () => {
    expect(limpiar('El rodal C041 cambio de 6,91 a 6,86 ha. rodal:C041 sigue (6,91 -> 6,86 ha); camino:A esta a 15,9 m de un BNP (y=-0,469).'))
      .toBe('El rodal C041 cambió de 6,91 a 6,86 ha. el rodal C041 sigue (6,91 a 6,86 ha); el camino A está a 15,9 m de un bosque nativo de preservación.')
  })
})
