/* Ubica una cita en el texto de una página con la misma normalización del backend
   (marlos/observaciones.py norm: sin tildes, minúsculas, solo letras y dígitos). */

function plegar(c: string): string {
  return c.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

interface Normalizado { texto: string; indices: number[] }

export function normalizar(t: string): Normalizado {
  let texto = ''
  const indices: number[] = []
  for (let i = 0; i < t.length; i++) {
    for (const c of plegar(t[i]!)) {
      if (/[a-z0-9]/.test(c)) { texto += c; indices.push(i) }
    }
  }
  return { texto, indices }
}

/** [inicio, fin) en el texto original, o null. Si la cita entera no está, prueba con su primera mitad. */
export function ubicarCita(pagina: string, cita: string): [number, number] | null {
  const p = normalizar(pagina)
  const objetivo = normalizar(cita).texto
  if (objetivo.length < 8) return null
  for (const largo of [objetivo.length, Math.floor(objetivo.length / 2), 40]) {
    if (largo < 20 && largo !== objetivo.length) continue
    const k = p.texto.indexOf(objetivo.slice(0, largo))
    if (k >= 0) return [p.indices[k]!, p.indices[k + largo - 1]! + 1]
  }
  return null
}

/** Página de pdftotext -layout en párrafos legibles: une líneas, colapsa espacios, conserva cortes dobles. */
export function enParrafos(pagina: string): string[] {
  return pagina.split(/\n\s*\n/).map((p) => p.split('\n').map((l) => l.trim()).filter(Boolean).join(' ').replace(/\s{2,}/g, ' '))
    .filter((p) => p.length > 0)
}
