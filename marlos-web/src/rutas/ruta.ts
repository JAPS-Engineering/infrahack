/* Rutas por hash: #/, #/p/<proyecto>[/entrelazado|/organismos],
   #/p/<proyecto>/c/<corrida>[/grafo|/mapa|/icsara|/comparacion|/iteracion] con consulta ?h=<hallazgo>&ritmo=10.
   Mapa e Iteración solo existen si el proyecto trae datos de Argos. */
export type VistaCorrida = 'grafo' | 'mapa' | 'icsara' | 'comparacion' | 'iteracion'

export type Ruta =
  | { pantalla: 'inicio' }
  | { pantalla: 'proyecto'; p: string }
  | { pantalla: 'entrelazado'; p: string }
  | { pantalla: 'organismos'; p: string }
  | { pantalla: 'corrida'; p: string; c: string; vista: VistaCorrida; h: string | null; ritmo: number | null }

const VISTAS: VistaCorrida[] = ['grafo', 'mapa', 'icsara', 'comparacion', 'iteracion']

export function leerRuta(hash: string, busqueda = ''): Ruta {
  const [camino = '', consulta = ''] = hash.replace(/^#/, '').split('?')
  const q = new URLSearchParams(consulta || busqueda.replace(/^\?/, ''))
  const partes = camino.split('/').filter(Boolean).map(decodeURIComponent)
  if (partes[0] !== 'p' || !partes[1]) return { pantalla: 'inicio' }
  const p = partes[1]
  if (partes[2] === 'entrelazado') return { pantalla: 'entrelazado', p }
  if (partes[2] === 'organismos') return { pantalla: 'organismos', p }
  if (partes[2] === 'c' && partes[3]) {
    const v = partes[4] as VistaCorrida
    const ritmo = q.get('ritmo')
    return { pantalla: 'corrida', p, c: partes[3], vista: VISTAS.includes(v) ? v : 'grafo', h: q.get('h'),
      ritmo: ritmo != null && ritmo !== '' && Number.isFinite(Number(ritmo)) ? Number(ritmo) : null }
  }
  return { pantalla: 'proyecto', p }
}

export function escribirRuta(r: Ruta): string {
  const e = encodeURIComponent
  switch (r.pantalla) {
    case 'inicio': return '#/'
    case 'proyecto': return `#/p/${e(r.p)}`
    case 'entrelazado': return `#/p/${e(r.p)}/entrelazado`
    case 'organismos': return `#/p/${e(r.p)}/organismos`
    case 'corrida': {
      const q = new URLSearchParams()
      if (r.h) q.set('h', r.h)
      if (r.ritmo != null) q.set('ritmo', String(r.ritmo))
      const s = q.toString()
      return `#/p/${e(r.p)}/c/${e(r.c)}/${r.vista}${s ? '?' + s : ''}`
    }
  }
}
