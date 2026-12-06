import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { nombreCorto } from './documentos'
import type { NodoApi } from '../api/tipos'

const indice = JSON.parse(readFileSync(new URL('./__fixtures__/indice-cardenilla.json', import.meta.url), 'utf8')) as
  Record<string, NodoApi & { doc: string }>
const por = (doc: string) => nombreCorto({ ...indice[doc]! })

describe('nombreCorto con el índice real de Cardenilla', () => {
  it('capítulos por rol', () => {
    expect(por('Capitulo_1_Descripcio_769_n_de__00_CAP_1_Descripcio_n_de_Proyecto')).toBe('Cap. 1 Descripción del proyecto')
    expect(por('Capitulo_2_Det_y_Just_area_de___CAP_2_Det_y_Just_Area_de_Influencia')).toBe('Cap. 2 Área de influencia')
    expect(por('00_Cap_10_Normativa_Ambiental')).toBe('Cap. 10 Normativa y PAS')
  })
  it('anexos, apéndices y faltantes', () => {
    expect(por('Anexo_3_8_Flora_y_vegetacio_76__Anexo_3_8_Flora_y_Vegetacio_n_')).toBe('An. 3.8 Flora y vegetación')
    expect(por('Anexo_3_3_Suelo__Anexo_3_3_Suelo')).toBe('An. 3.3 Suelo')
    expect(por('Anexo_10_7_PAS_160__Anexo_10_7_PAS_160')).toBe('An. 10.7 PAS 160')
    expect(por('Anexo_3_9_Fauna_terrestre__Anexo_3_9_Fauna_Terrestre_Campan_a_Invierno')).toBe('An. 3.9 Fauna terrestre campaña invierno')
    expect(por('Anexo_3_8_Flora_y_vegetacio_76__Ape_ndice_I._Listado_Taxono_mico')).toBe('Ap. I del An. 3.8 Listado taxonómico')
    expect(por('faltante-anexo-10.6')).toBe('An. 10.6')
  })
  it('ningún nombre queda vacío ni con tildes partidas', () => {
    for (const doc of Object.keys(indice)) {
      const n = por(doc)
      expect(n.length).toBeGreaterThan(3)
      expect(n).not.toMatch(/[a-z]o n\b|—/)
    }
  })
})
