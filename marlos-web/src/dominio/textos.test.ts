import { describe, expect, it } from 'vitest'
import { nombreGrupo } from './organismos'
import { etiquetaPas, textoLegible } from './textos'

describe('textoLegible', () => {
  it('cambia la flecha por "a", con o sin espacios', () => {
    expect(textoLegible('tramo R_9→R_11')).toBe('tramo R_9 a R_11')
    expect(textoLegible('Norte → Planta')).toBe('Norte a Planta')
    expect(textoLegible('A->B')).toBe('A a B')
  })
  it('cambia rayas y semirrayas por guion', () => {
    expect(textoLegible('camino Norte–Planta')).toBe('camino Norte-Planta')
    expect(textoLegible('el titular — en su Adenda')).toBe('el titular - en su Adenda')
  })
  it('cambia las comillas angulares por curvas', () => {
    expect(textoLegible('el «Anexo 7-3»')).toBe('el “Anexo 7-3”')
  })
  it('deja igual un texto sin esos signos', () => {
    expect(textoLegible('Se solicita al titular aclarar el Anexo 7-1.')).toBe('Se solicita al titular aclarar el Anexo 7-1.')
  })
})

describe('etiquetaPas', () => {
  it('no repite "PAS" si el backend ya lo trae', () => {
    expect(etiquetaPas('PAS 148/149/150')).toBe('PAS 148/149/150')
    expect(etiquetaPas('148/149/150')).toBe('PAS 148/149/150')
    expect(etiquetaPas('pas 157')).toBe('PAS 157')
  })
})

describe('nombreGrupo', () => {
  it('escribe el grupo con tildes y su número', () => {
    expect(nombreGrupo('descripcion_1')).toBe('Descripción 1')
    expect(nombreGrupo('linea_base_2')).toBe('Línea de base 2')
    expect(nombreGrupo('impactos')).toBe('Impactos')
    expect(nombreGrupo('medidas_seguimiento')).toBe('Medidas y seguimiento')
    expect(nombreGrupo('normativa_pas_1')).toBe('Normativa y PAS 1')
  })
})
