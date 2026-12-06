import { afterEach, expect, it, vi } from 'vitest'
import { api, ErrorApi } from '../../api/cliente'
import { leerComparacion } from './useComparacion'

afterEach(() => vi.restoreAllMocks())

it('distingue una evaluación ausente de un inventario vacío', async () => {
  const evaluacion = vi.spyOn(api, 'evaluacion').mockRejectedValueOnce(new ErrorApi(404, 'sin evaluación'))
  const reales = vi.spyOn(api, 'reales').mockResolvedValue({})
  expect(await leerComparacion('p', 'c')).toEqual({ estado: 'sin-evaluacion' })
  expect(reales).not.toHaveBeenCalled()
  evaluacion.mockResolvedValue({})
  expect(await leerComparacion('p', 'c')).toEqual({ estado: 'listo', evaluacion: {}, reales: {} })
})

it('conserva el error de lectura de los oficios reales sin sustituirlos por cero', async () => {
  vi.spyOn(api, 'evaluacion').mockResolvedValue({})
  vi.spyOn(api, 'reales').mockRejectedValue(new ErrorApi(500, 'oficios inaccesibles'))
  await expect(leerComparacion('p', 'c')).rejects.toThrow('oficios inaccesibles')
})
