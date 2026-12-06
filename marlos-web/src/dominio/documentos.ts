/* Nombres cortos de documento para la interfaz ("Cap. 2 Área de influencia", "An. 3.8 Flora y vegetación").
   Los títulos del backend vienen de nombres de archivo del SEIA, con tildes partidas ("Descripcio n"). */
import type { NodoApi } from '../api/tipos'

const ROLES: Record<string, string> = {
  descripcion_proyecto: 'Descripción del proyecto', area_influencia: 'Área de influencia', linea_base: 'Línea de base',
  prediccion_impactos: 'Predicción de impactos', art11: 'Art. 11', medidas: 'Medidas', seguimiento: 'Seguimiento',
  normativa: 'Normativa y PAS', compromisos_voluntarios: 'Compromisos voluntarios', contingencias: 'Contingencias',
  ficha_resumen: 'Ficha resumen', participacion_consulta: 'Participación ciudadana',
}

const ARREGLOS: [RegExp, string][] = [
  [/([a-z])o n\b/g, '$1ón'], [/\bLi nea\b/gi, 'Línea'], [/\bApe ndice\b/gi, 'Apéndice'], [/\bTaxono mico\b/gi, 'Taxonómico'],
  [/\bCampan a\b/gi, 'Campaña'], [/\bCaracteri sticas\b/gi, 'Características'], [/\bvegetacio\b/gi, 'vegetación'],
  [/\bCapitulo\b/g, 'Capítulo'],
]

/** Arregla tildes partidas y espacios. */
export function limpiarTexto(t: string): string {
  let s = t.normalize('NFC')
  for (const [rx, rep] of ARREGLOS) s = s.replace(rx, rep)
  return s.replace(/\s+/g, ' ').trim()
}

/** Primera palabra como viene; las demás en minúscula salvo siglas (PAS, EXPLODESA) y números. */
function oracion(t: string): string {
  const palabras = t.split(' ')
  const mayus = palabras.filter((p) => /[A-ZÁÉÍÓÚÑ]{2,}/.test(p) && p === p.toUpperCase()).length
  const todoMayus = mayus > palabras.length * 0.6
  return palabras.map((p, i) => {
    if (todoMayus) return i === 0 ? p.charAt(0) + p.slice(1).toLowerCase() : p.toLowerCase()
    if (p === p.toUpperCase()) return p
    if (i === 0) return p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()
    return p.toLowerCase()
  }).join(' ')
}

/** Parte del título después de la carpeta ("Carpeta — Archivo"). */
function archivo(titulo: string): string {
  const partes = titulo.split(' — ')
  return limpiarTexto(partes[partes.length - 1] ?? titulo)
}

function temaAnexo(titulo: string, anexo: string): string {
  const num = anexo.replace('.', '[ ._-]')
  const rx = new RegExp(`^(?:00\\s+)?(?:Portada\\s+)?Anexo\\s+${num}\\s*`, 'i')
  return oracion(archivo(titulo).replace(rx, '').trim())
}

export function nombreCorto(n: Pick<NodoApi, 'titulo' | 'tipo' | 'capitulo' | 'anexo' | 'apendice' | 'rol' | 'faltante' | 'portada'>): string {
  if (n.faltante) return n.anexo ? `An. ${n.anexo}` : limpiarTexto(n.titulo.replace(/\(no está en el material\)/, ''))
  if (n.tipo === 'capitulo' && n.capitulo != null) {
    const tema = (n.rol && ROLES[n.rol]) ?? oracion(archivo(n.titulo).replace(/^(?:00\s+)?Cap(?:ítulo|\.)?\s*\d+\.?\s*/i, ''))
    return `Cap. ${n.capitulo} ${tema}`
  }
  if (n.tipo === 'anexo' && n.anexo) {
    const tema = temaAnexo(n.titulo, n.anexo)
    return `${n.portada ? 'Portada an.' : 'An.'} ${n.anexo}${tema ? ' ' + tema : ''}`
  }
  if (n.tipo === 'apendice') {
    const tema = oracion(archivo(n.titulo).replace(/^Apéndice\s+[IVX]+\.?\s*/i, ''))
    return `Ap. ${n.apendice ?? ''}${n.anexo ? ` del An. ${n.anexo}` : ''} ${tema}`.replace(/\s+/g, ' ').trim()
  }
  const base = archivo(n.titulo).replace(/\b\d{4}\.\d{2}\.\d{2}\.?\s*/g, '').replace(/\s\d{6,}$/, '')
  return recortar(oracion(base.replace(/^Doc\.?\s*/i, 'Doc. ')), 44)
}

export function recortar(t: string, max: number): string {
  return t.length <= max ? t : t.slice(0, max - 1).trimEnd() + '…'
}

/** Rótulo breve para la carátula y las citas cortas: "Cap. 10" o "An. 3.8". */
export function siglaDocumento(n: Pick<NodoApi, 'tipo' | 'capitulo' | 'anexo' | 'apendice'>): string {
  if (n.tipo === 'capitulo' && n.capitulo != null) return `Cap. ${n.capitulo}`
  if (n.anexo) return n.tipo === 'apendice' ? `Ap. ${n.apendice ?? ''} del An. ${n.anexo}` : `An. ${n.anexo}`
  return 'Doc.'
}
