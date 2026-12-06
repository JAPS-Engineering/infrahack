/* Llamadas a la API de Marlos (127.0.0.1:8770, por el proxy /api en desarrollo). */
import type { Corrida, DetalleEvaluacion, Estimacion, Evaluacion, GrafoApi, Hallazgo, ObservacionIcsara, Proyecto,
  ProyectoBase } from './tipos'

export class ErrorApi extends Error {
  constructor(public estado: number, mensaje: string) { super(mensaje) }
}

async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init)
  if (!r.ok) {
    let detalle = r.statusText
    try { detalle = (await r.json()).detail ?? detalle } catch { /* cuerpo sin JSON */ }
    throw new ErrorApi(r.status, String(detalle))
  }
  const tipo = r.headers.get('content-type') ?? ''
  return (tipo.includes('json') ? r.json() : r.text()) as Promise<T>
}

const json = (cuerpo: unknown): RequestInit => ({
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo),
})

export const rutaProyecto = (p: string) => `/api/proyectos/${encodeURIComponent(p)}`
export const rutaCorrida = (p: string, c: string) => `${rutaProyecto(p)}/corridas/${encodeURIComponent(c)}`

export const api = {
  proyectos: () => pedir<ProyectoBase[]>('/api/proyectos'),
  proyecto: (p: string) => pedir<Proyecto>(rutaProyecto(p)),
  grafo: (p: string) => pedir<GrafoApi>(`${rutaProyecto(p)}/grafo`),
  pagina: (p: string, doc: string, n: number) =>
    pedir<string>(`${rutaProyecto(p)}/docs/${encodeURIComponent(doc)}/paginas/${n}`),
  crearDesdeSeia: (seia_id: string, ciego: boolean) => pedir<{ proyecto: string }>('/api/proyectos', json({ seia_id, ciego })),
  estimar: (p: string, motor: string, organismos: string[]) =>
    pedir<Estimacion>(`${rutaProyecto(p)}/estimar`, json({ motor, organismos })),
  lanzar: (p: string, motor: string, organismos: string[]) =>
    pedir<{ corrida: string }>(`${rutaProyecto(p)}/corridas`, json({ motor, organismos })),
  corrida: (p: string, c: string) => pedir<Corrida>(rutaCorrida(p, c)),
  cancelar: (p: string, c: string) => pedir<{ cancelada: boolean }>(`${rutaCorrida(p, c)}/cancelar`, { method: 'POST' }),
  hallazgos: (p: string, c: string) => pedir<Hallazgo[]>(`${rutaCorrida(p, c)}/hallazgos`),
  icsara: (p: string, c: string) => pedir<ObservacionIcsara[]>(`${rutaCorrida(p, c)}/icsara`),
  evaluacion: (p: string, c: string) => pedir<Evaluacion>(`${rutaCorrida(p, c)}/evaluacion`),
  reales: (p: string, c: string) => pedir<Record<string, number>>(`${rutaCorrida(p, c)}/evaluacion/reales`),
  detalleEvaluacion: (p: string, c: string, entidad: string) =>
    pedir<DetalleEvaluacion>(`${rutaCorrida(p, c)}/evaluacion/detalle/${encodeURIComponent(entidad)}`),
  argos: <T>(p: string, archivo: 'geometria' | 'sesion' | 'iteracion') => pedir<T>(`${rutaProyecto(p)}/argos/${archivo}`),
}

export const urlIcsara = (p: string, c: string, formato: 'md' | 'json') => `${rutaCorrida(p, c)}/icsara?formato=${formato}`
