import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { EventoIngesta } from '../api/tipos'
import { enParrafos, ubicarCita } from './citas'
import { faltantesCitados, leerMotivo } from './faltantes'
import { filasFases, ingestaInicial, ingestaLista, reducirIngesta } from './ingesta'

const eventos = readFileSync(new URL('./__fixtures__/ingesta-cardenilla.jsonl', import.meta.url), 'utf8')
  .trim().split('\n').map((l) => JSON.parse(l) as EventoIngesta)

describe('ingesta real de Cardenilla', () => {
  it('cuenta documentos, relaciones y organismos', () => {
    const s = reducirIngesta(ingestaInicial, eventos)
    expect(ingestaLista(s)).toBe(true)
    expect(s.ordenDocs).toHaveLength(45)
    expect(s.enlaces).toHaveLength(93)
    expect(s.organismos.filter((o) => o.sugerido)).toHaveLength(12)
    expect(filasFases(s, 'seia').every((f) => f.estado === 'hecha')).toBe(true)
  })
  it('a mitad de las relaciones la fase dice cuántas van', () => {
    const corte = eventos.findIndex((e) => e.tipo === 'enlace_agregado') + 61
    const s = reducirIngesta(ingestaInicial, eventos.slice(0, corte))
    const rel = filasFases(s, 'seia').find((f) => f.fase === 'enlaces')!
    expect(rel).toMatchObject({ estado: 'en-curso', cifra: '61 de 93' })
    expect(filasFases(s, 'seia').find((f) => f.fase === 'organismos')!.estado).toBe('pendiente')
  })
  it('faltantes con cuántas veces se citan', () => {
    const s = reducirIngesta(ingestaInicial, eventos)
    const f = faltantesCitados(s.docs, s.enlaces)
    expect(f).toHaveLength(15)
    expect(f[0]!.veces).toBeGreaterThanOrEqual(f[f.length - 1]!.veces)
    expect(f.every((x) => x.doc.faltante)).toBe(true)
  })
})

describe('motivos y citas', () => {
  it('lee cita, página y menciones del motivo', () => {
    expect(leerMotivo('cita «…cumplirá con las condiciones descritas en el Anexo 10-4 PAS 142.…» (pág. 48); 3 menciones'))
      .toEqual({ cita: 'cumplirá con las condiciones descritas en el Anexo 10-4 PAS 142.', pagina: 48, menciones: 3 })
  })
  it('ubica la cita aunque el texto tenga saltos de línea, tildes y espacios de -layout', () => {
    const pag = 'La generación de potenciales riesgos naturales, y que a su\n   vez podrían generar afectación a las áreas del\n Proyecto'
    const r = ubicarCita(pag, 'que a su vez podrian generar afectacion')
    expect(r).not.toBeNull()
    expect(pag.slice(r![0], r![1])).toBe('que a su\n   vez podrían generar afectación')
    expect(ubicarCita(pag, 'una frase que no está en ninguna parte del texto')).toBeNull()
  })
  it('arma párrafos legibles', () => {
    expect(enParrafos('  Título\n\n  línea uno\n  línea   dos\n')).toEqual(['Título', 'línea uno línea dos'])
  })
})
