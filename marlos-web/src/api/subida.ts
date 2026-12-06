/* Subida multipart de PDF y ZIP a POST /api/proyectos con progreso por archivo (XMLHttpRequest). */
export interface ProgresoArchivo { nombre: string; bytes: number; enviados: number }

export function subirArchivos(nombre: string, archivos: File[], alProgreso: (p: ProgresoArchivo[]) => void,
  señal?: AbortSignal): Promise<{ proyecto: string }> {
  const datos = new FormData()
  datos.set('nombre', nombre)
  for (const a of archivos) datos.append('archivos', a, a.name)
  const tamanos = archivos.map((a) => a.size)
  const total = tamanos.reduce((x, y) => x + y, 0) || 1
  return new Promise((resolver, rechazar) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/proyectos')
    xhr.responseType = 'json'
    xhr.upload.onprogress = (ev) => {
      let resto = ev.lengthComputable ? (ev.loaded / ev.total) * total : 0
      alProgreso(archivos.map((a, i) => {
        const enviados = Math.max(0, Math.min(tamanos[i]!, resto))
        resto -= tamanos[i]!
        return { nombre: a.name, bytes: a.size, enviados }
      }))
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolver(xhr.response as { proyecto: string })
      else rechazar(new Error((xhr.response as { detail?: string } | null)?.detail ?? `error ${xhr.status}`))
    }
    xhr.onerror = () => rechazar(new Error('La subida se cortó'))
    xhr.onabort = () => rechazar(new Error('Subida cancelada'))
    señal?.addEventListener('abort', () => xhr.abort())
    xhr.send(datos)
  })
}
