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

  it('el mismo conjunto de hallazgos en las tres versiones, como en la lámina: CONAF 5 y DGA 1', () => {
    const ids = (v: 0 | 1 | 2) => H[v].map((h) => h.id).sort()
    expect(ids(1)).toEqual(['CONAF-02', 'CONAF-03', 'CONT-01', 'DGA-03', 'franja-camino-10', 'franja-caminos-eia'])
    expect(ids(0)).toEqual(ids(1))
    expect(ids(2)).toEqual(ids(1))
    for (const v of [0, 1, 2] as const) {
      expect(H[v].filter((h) => h.servicio === 'CONAF')).toHaveLength(5)
      expect(H[v].filter((h) => h.servicio === 'DGA')).toHaveLength(1)
      expect(H[v].every((h) => h.version === v)).toBe(true)
    }
  })

  it('CONAF-02 se agrupa por regla: una ficha con los cuatro rodales', () => {
    for (const v of [1, 2] as const) {
      const h = H[v].filter((x) => x.regla === 'CONAF-02')
      expect(h).toHaveLength(1)
      expect(h[0]!.texto).toMatch(/C041.*C044.*C052/)
    }
    expect(H[1].find((h) => h.id === 'CONAF-02')?.medida).toMatchObject({ cifra: '3,62 ha', referencia: 'de 4,42 ha en el EIA' })
  })

  it('solo cambia el estado: abierto, resuelto o todavía no aparece', () => {
    const estado = (v: 0 | 1 | 2, id: string) => H[v].find((h) => h.id === id)!
    expect(estado(0, 'franja-camino-10')).toMatchObject({ estado: 'pendiente', nota: 'Aparece en la Adenda 1', enMapa: false })
    expect(estado(0, 'franja-caminos-eia')).toMatchObject({ estado: 'abierto', medida: { cifra: '0,1 m' } })
    expect(estado(1, 'franja-caminos-eia')).toMatchObject({ estado: 'resuelto', nota: 'Resuelto en la Adenda 1' })
    expect(estado(2, 'franja-caminos-eia')).toMatchObject({ estado: 'resuelto', nota: 'Resuelto en la Adenda 1' })
    expect(estado(2, 'franja-camino-10')).toMatchObject({ estado: 'resuelto', nota: 'Resuelto en la Propuesta', medida: { cifra: '31,1 m', cumple: true } })
    expect(estado(2, 'DGA-03')).toMatchObject({ estado: 'resuelto', ilustrativo: true })
  })

  it('en la Adenda 1, el camino 10 a 14,1 m va primero, con su cita del Cap. 1 y la reparación de Argos', () => {
    const h = principal(H[1])!
    expect(h.id).toBe('franja-camino-10')
    expect(H[1][0]!.id).toBe('franja-camino-10')
    expect(h.medida).toMatchObject({ cifra: '14,1 m', referencia: 'de 30 m exigidos', cumple: false })
    expect(h.cita?.donde).toBe('EIA Cap. 1 Descripción del proyecto, pág. 91')
    expect(h.propuesta?.texto).toBe('Mover un tramo de 247 m del camino 10, como máximo 17,4 m (vértices V2 y V3). Queda a 31,1 m del bosque y no cruza cauces nuevos.')
    expect(h.propuesta?.verEnPropuesta).toBe('franja-camino-10')
  })

  it('los resueltos van después de los abiertos y dicen dónde se resolvieron', () => {
    const ult = H[1][H[1].length - 1]!
    expect(ult.abierto).toBe(false)
    expect(ult.nota).toBe('Resuelto en la Adenda 1')
    expect(ult.medida?.cumple).toBe(true)
  })

  it('cita del oficio de CONAF con su folio', () => {
    expect(H[1].find((h) => h.id === 'CONAF-02')?.cita?.donde).toBe('CONAF, ORD. 18-EA/2025, pág. 3')
  })

  it('hallazgos sin objeto en el mapa y DGA ilustrativo', () => {
    expect(H[0].find((h) => h.id === 'CONT-01')?.enMapa).toBe(false)
    const dga = H[1].find((h) => h.servicio === 'DGA')!
    expect(dga.ilustrativo).toBe(true)
    expect(dga.texto).not.toMatch(/permisos|Ilustrativo/)
  })

  it('redacción sin flechas, con tildes y nombres', () => {
    expect(limpiar('El rodal C041 cambio de 6,91 a 6,86 ha. rodal:C041 sigue (6,91 -> 6,86 ha); camino:A esta a 15,9 m de un BNP (y=-0,469).'))
      .toBe('El rodal C041 cambió de 6,91 a 6,86 ha. el rodal C041 sigue (6,91 a 6,86 ha); el camino A está a 15,9 m de un bosque nativo de preservación.')
  })
})
