import { describe, expect, it } from 'vitest'
import { alternarTema, CLAVE_TEMA, guardarTema, leerGuardado, temaInicial } from './tema'

const memoria = (inicial: Record<string, string> = {}) => {
  const datos = new Map(Object.entries(inicial))
  return { getItem: (k: string) => datos.get(k) ?? null, setItem: (k: string, v: string) => { datos.set(k, v) }, datos }
}
const roto = { getItem: () => { throw new Error('bloqueado') }, setItem: () => { throw new Error('bloqueado') } }

describe('tema', () => {
  it('lo guardado manda sobre el sistema', () => {
    expect(temaInicial(null, leerGuardado(memoria({ [CLAVE_TEMA]: 'claro' })), true)).toEqual({ tema: 'claro', elegido: true })
    expect(temaInicial(undefined, leerGuardado(memoria({ [CLAVE_TEMA]: 'oscuro' })), false)).toEqual({ tema: 'oscuro', elegido: true })
  })

  it('lo fijado en el documento manda sobre lo guardado', () => {
    expect(temaInicial('oscuro', 'claro', false)).toEqual({ tema: 'oscuro', elegido: true })
  })

  it('sin elección sigue al sistema', () => {
    expect(temaInicial(undefined, null, true)).toEqual({ tema: 'oscuro', elegido: false })
    expect(temaInicial(undefined, null, false)).toEqual({ tema: 'claro', elegido: false })
  })

  it('ignora valores inválidos y almacenamiento bloqueado', () => {
    expect(leerGuardado(memoria({ [CLAVE_TEMA]: 'sepia' }))).toBeNull()
    expect(leerGuardado(roto)).toBeNull()
    expect(leerGuardado(null)).toBeNull()
    expect(temaInicial('sepia', null, false)).toEqual({ tema: 'claro', elegido: false })
    expect(() => guardarTema(roto, 'oscuro')).not.toThrow()
  })

  it('alterna y guarda', () => {
    expect(alternarTema('claro')).toBe('oscuro')
    expect(alternarTema('oscuro')).toBe('claro')
    const m = memoria()
    guardarTema(m, alternarTema('claro'))
    expect(m.datos.get(CLAVE_TEMA)).toBe('oscuro')
    expect(leerGuardado(m)).toBe('oscuro')
  })
})
