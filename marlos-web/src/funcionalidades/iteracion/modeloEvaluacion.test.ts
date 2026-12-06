import { describe, expect, it } from 'vitest'
import type { IteracionArgos } from '../../api/tiposArgos'
import datos from '../../dominio/__fixtures__/iteracion-penco.json'
import { estadoEn } from '../../dominio/iteracion'
import { modeloEvaluacion } from './modeloEvaluacion'

const it_ = datos as unknown as IteracionArgos

describe('grafo de la evaluación', () => {
  it('las observaciones y respuestas no son nodos: son aristas del organismo a su objeto', () => {
    const m = modeloEvaluacion(estadoEn(it_, 63))
    expect(m.nodos.some((n) => /^(obs|resp):/.test(n.id))).toBe(false)
    const n9 = m.aristas.find((a) => a.id === 'obs:conaf-9')!
    expect(n9).toMatchObject({ de: 'org:CONAF', a: 'camino:adenda-10', estilo: 'recien', texto: 'N.º 9 resuelta' })
    expect(m.aristas.find((a) => a.id === 'obs:conaf-8')).toMatchObject({ estilo: 'abierta', texto: 'N.º 8', a: 'compromiso:franja-30m' })
    expect(m.aristas.find((a) => a.id === 'obs:conaf-2')?.estilo).toBe('resuelta')
  })

  it('formas: documentos, anexos, obras reemplazadas, línea de base, normas, organismos', () => {
    const m = modeloEvaluacion(estadoEn(it_, 63))
    const f = (id: string) => m.nodos.find((n) => n.id === id)?.forma
    expect([f('eia'), f('adenda-2'), f('icsara:1')]).toEqual(['doc', 'doc', 'doc'])
    expect(f('src:anexo-fauna')).toBe('anexo')
    expect(f('grupo:caminos')).toBe('obraReemplazada')
    expect(f('camino:adenda-10')).toBe('obraReemplazada')
    expect(f('rodal:C290')).toBe('bosque')
    expect(f('cauce:S1')).toBe('agua')
    expect(f('grupo:normas')).toBe('norma')
    expect(f('compromiso:franja-30m')).toBe('compromiso')
    expect(f('org:TITULAR')).toBe('org')
  })

  it('agrupa normas, caminos A a D y las fuentes sin relación propia, como la lámina 09', () => {
    const m = modeloEvaluacion(estadoEn(it_, 63))
    const nodo = (id: string) => m.nodos.find((n) => n.id === id)
    expect(m.nodos.length).toBeGreaterThanOrEqual(24)
    expect(m.nodos.length).toBeLessThanOrEqual(30)
    expect(m.nodos.some((n) => /^(norma|guia|regla):|^camino:[A-D]$/.test(n.id))).toBe(false)
    expect(nodo('grupo:normas')?.etiqueta).toBe('16 normas')
    expect(nodo('grupo:caminos')?.etiqueta).toBe('Caminos A a D (reemplazados)')
    expect(nodo('grupo:anexos')?.etiqueta).toBe('Otros 6 anexos')
    // las fuentes con relación propia siguen sueltas; las aristas se trasladan al grupo sin repetirse ni cerrarse en sí
    expect(nodo('src:anexo-hidrologia')?.forma).toBe('anexo')
    expect(m.aristas.find((a) => a.id === 'obs:conaf-1')).toMatchObject({ a: 'grupo:caminos', estilo: 'abierta', texto: 'N.º 1' })
    expect(m.aristas.filter((a) => a.de === 'eia' && a.a === 'grupo:normas')).toHaveLength(1)
    expect(m.aristas.some((a) => a.de === a.a)).toBe(false)
    const ids = new Set(m.nodos.map((n) => n.id))
    expect(m.aristas.every((a) => ids.has(a.de) && ids.has(a.a))).toBe(true)
  })

  it('al ingreso del EIA no hay nada que agrupar', () => {
    const m = modeloEvaluacion(estadoEn(it_, 0))
    expect(m.nodos.some((n) => n.id.startsWith('grupo:'))).toBe(false)
  })

  it('al cierre la RCA es un nodo y nada queda abierto ni grueso', () => {
    const m = modeloEvaluacion(estadoEn(it_, 80))
    expect(m.nodos.find((n) => n.id === 'rca')?.forma).toBe('rca')
    expect(m.aristas.filter((a) => a.estilo === 'abierta' || a.estilo === 'recien')).toHaveLength(0)
  })
})
