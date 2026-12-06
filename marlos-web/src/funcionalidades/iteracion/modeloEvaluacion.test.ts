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
    expect(f('camino:B')).toBe('obraReemplazada')
    expect(f('camino:adenda-10')).toBe('obraReemplazada')
    expect(f('rodal:C290')).toBe('bosque')
    expect(f('cauce:S1')).toBe('agua')
    expect(f('norma:ley-20283')).toBe('norma')
    expect(f('compromiso:franja-30m')).toBe('compromiso')
    expect(f('org:TITULAR')).toBe('org')
  })

  it('al cierre la RCA es un nodo y nada queda abierto ni grueso', () => {
    const m = modeloEvaluacion(estadoEn(it_, 80))
    expect(m.nodos.find((n) => n.id === 'rca')?.forma).toBe('rca')
    expect(m.aristas.filter((a) => a.estilo === 'abierta' || a.estilo === 'recien')).toHaveLength(0)
  })
})
