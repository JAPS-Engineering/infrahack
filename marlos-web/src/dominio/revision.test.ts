import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { EventoCorrida } from '../api/tipos'
import { porGravedad, reducirRevision, resumenAgentes, revisionInicial } from './revision'

/* Secuencia real: corrida inkling de Cardenilla (14 agentes, 164 hallazgos, ICSARA de 153). */
const eventos = readFileSync(new URL('./__fixtures__/inkling-cardenilla.jsonl', import.meta.url), 'utf8')
  .trim().split('\n').map((l) => JSON.parse(l) as EventoCorrida)

describe('reducirRevision con eventos.jsonl real', () => {
  it('reconstruye la corrida terminada', () => {
    const s = reducirRevision(revisionInicial, eventos)
    expect(s.estado).toBe('terminada')
    expect(s.motor).toBe('inkling')
    expect(s.totalAgentes).toBe(14)
    expect(s.ordenAgentes).toHaveLength(14)
    expect(s.hallazgos).toHaveLength(164)
    expect(s.icsara.version).toBe(15)
    expect(Object.values(s.icsara.porCapitulo).reduce((a, b) => a + b, 0)).toBe(153)
    expect(s.oficios).toEqual({ SAG: 55, DGA: 45, SERNAGEOMIN: 62 })
    expect(s.uso?.tokens).toBe(1636382)
    expect(resumenAgentes(s)).toEqual({ leyendo: 0, terminaron: 14, enCola: 0, conError: 0 })
    const g = porGravedad(s.hallazgos)
    expect(g.alta + g.media + g.baja).toBe(164)
  })

  it('la cuenta por agente cuadra con el total aunque los hallazgos lleguen después de agente_termina', () => {
    const s = reducirRevision(revisionInicial, eventos)
    const suma = s.ordenAgentes.reduce((n, id) => n + s.agentes[id]!.n, 0)
    expect(suma).toBe(164)
  })

  it('a mitad de camino hay agentes leyendo y en cola', () => {
    const mitad = eventos.findIndex((e) => e.tipo === 'hallazgo') + 1
    const s = reducirRevision(revisionInicial, eventos.slice(0, mitad))
    const r = resumenAgentes(s)
    expect(r.leyendo).toBeGreaterThan(0)
    expect(r.leyendo + r.terminaron + r.enCola).toBe(14)
    const lector = Object.values(s.agentes).find((a) => a.doc)
    expect(lector?.pagIni).toBeGreaterThan(0)
  })

  it('en lotes da lo mismo que de una vez y descarta eventos repetidos al reconectar', () => {
    let s = revisionInicial
    for (let i = 0; i < eventos.length; i += 37) s = reducirRevision(s, eventos.slice(Math.max(0, i - 5), i + 37))
    const deUna = reducirRevision(revisionInicial, eventos)
    expect(s.hallazgos.map((h) => h.id)).toEqual(deUna.hallazgos.map((h) => h.id))
    expect(s.ultimoId).toBe(deUna.ultimoId)
  })
})
