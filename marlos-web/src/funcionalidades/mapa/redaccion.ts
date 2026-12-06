/* Redacción de Argos sobre los textos de la demo de origen del mapa (sesion.json): tildes, nombres de objeto y
   documentos como en un oficio. Las cifras no se tocan: salen tal cual de sesion.json. */

/** Palabras que la demo de origen escribe sin tilde (solo las que aparecen en sus salidas). */
const TILDES: [RegExp, string][] = [
  [/\blinea(s)?\b/g, 'línea$1'], [/\besta a\b/g, 'está a'], [/\bestan\b/g, 'están'], [/\bcambio de\b/g, 'cambió de'],
  [/\balejo\b/g, 'alejó'], [/\breemplazo\b/g, 'reemplazó'], [/\bo mas\b/g, 'o más'], [/\bmedicion\b/g, 'medición'],
  [/\bdiseno\b/g, 'diseño'], [/\bhidrografica\b/g, 'hidrográfica'], [/\bextension\b/g, 'extensión'], [/\bmaxima\b/g, 'máxima'],
  [/\bespecifico\b/g, 'específico'], [/\brazon\b/g, 'razón'], [/\bmetodo\b/g, 'método'], [/\bCampana\b/g, 'Campaña'],
  [/\balteracion\b/g, 'alteración'], [/\bhabitat\b/g, 'hábitat'], [/\bcategoria\b/g, 'categoría'], [/\bconservacion\b/g, 'conservación'],
  [/\bpreservacion\b/g, 'preservación'], [/\bcartografia\b/g, 'cartografía'], [/\bunion\b/g, 'unión'], [/\bCapitulo\b/g, 'Capítulo'],
  [/\bmodulo\b/g, 'módulo'], [/\bvalidos\b/g, 'válidos'], [/\besta (mal|sobre)\b/g, 'está $1'], [/\bseria\b/g, 'sería'],
  [/~\s?/g, 'cerca de '], [/(\d)\.(\d+)(?=\s?(m|ha|m\/s|m3\/s)\b)/g, '$1,$2'],
]

const OBJETOS: [RegExp, string][] = [
  [/\bcamino:adenda-10-rev\b/g, 'el camino 10 corregido'], [/\bcamino:adenda-(\d+)\b/g, 'el camino $1'],
  [/\bcamino:([A-D])\b/g, 'el camino $1'], [/\brodal:(C\d+)\b/g, 'el rodal $1'], [/\bobra-BNP\b/g, 'de obra a bosque'],
  [/\bde un BNP\b/g, 'de un bosque nativo de preservación'], [/\(BNP del EIA incluidos\)/g, '(bosques del EIA incluidos)'],
  [/\bdel BNP\b/g, 'del bosque'], [/\bBNP\b/g, 'bosque nativo de preservación'],
]

/** Limpia un texto de Argos: quita marcas internas, flechas y coordenadas; pone tildes y nombres. */
export function limpiar(texto: string): string {
  let s = texto
    .replace(/^\[Ilustrativo[^\]]*\]\s*/, '')
    .replace(/\s*\((redaccion|redacción) por [^)]*\)/g, '')
    .replace(/\s*\(y=[^)]*\)/g, '')
    .replace(/\s*\(permisos\.py\)/g, '')
    .replace(/\s*->\s*/g, ' a ')
  for (const [re, por] of [...OBJETOS, ...TILDES]) s = s.replace(re, por)
  s = s.replace(/\s+([.,;:])/g, '$1').replace(/\s{2,}/g, ' ').trim()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const cifra = (n: number, decimales = 2) => n.toLocaleString('es-CL', { maximumFractionDigits: decimales })

/** Nombre de un documento citado por Argos ("oficio-conaf-r2 (ORD 18-EA/2025)" pasa a "CONAF, ORD. 18-EA/2025"). */
export function nombreDoc(docId: string): string {
  const base = docId.split(' (')[0] ?? docId
  const nota = docId.match(/\(([^)]*)\)/)?.[1]?.replace(/\bORD /, 'ORD. ')
  if (base === 'eia-cap01') return 'EIA Cap. 1 Descripción del proyecto'
  if (base === 'anexo-5-2') return `Anexo 5-2 Flora${nota ? ` (${nota})` : ''}`
  if (base === 'oficio-conaf-r2') return `CONAF, ${nota ?? 'oficio de la segunda ronda'}`
  if (base === 'pas149-anexo-10-11') return 'PAS 149, Anexo 10-11'
  return limpiar(base.replace(/-/g, ' '))
}

/** Etiqueta corta de un objeto o documento de Argos (grafo y bitácora). */
export function etiquetaDeId(id: string, label?: string): string {
  const fijo: Record<string, string> = {
    eia: 'EIA', 'anexo-5-2': 'An. 5-2 Flora', 'eia-cap01': 'Cap. 1 Descripción', 'cartografia-eia': 'Cartografía EIA',
    'pas149-anexo-10-11': 'PAS 149', 'compromiso:franja-30m': 'Franja de 30 m', 'proyecto:corta-plantaciones': 'Corta de plantaciones',
    'camino:adenda-10': 'Camino 10', 'camino:adenda-10-rev': 'Camino 10 corregido', rca: 'RCA', 'org:TITULAR': 'Tit.',
  }
  if (fijo[id]) return fijo[id]!
  let m: RegExpMatchArray | null
  if ((m = id.match(/^camino:([A-D])$/))) return `Camino ${m[1]}`
  if ((m = id.match(/^rodal:(C\d+)$/))) return `Rodal ${m[1]}`
  if ((m = id.match(/^regla:(.+)$/))) return m[1]!
  if ((m = id.match(/^org:(.+)$/))) return m[1]!
  if ((m = id.match(/^adenda-(\d+)$/))) return `Adenda ${m[1]}`
  if ((m = id.match(/^icsara:(\d+)$/))) return `ICSARA ${m[1]}`
  if (label && label !== id) return label.replace(/^EIA .*/, 'EIA')
  return limpiar(id.replace(/^[a-z]+:/, '').replace(/-/g, ' '))
}
