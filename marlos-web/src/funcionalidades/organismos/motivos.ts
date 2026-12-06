/* Motivos de la selección (marlos/seleccion.py) escritos para leer. */
const ARREGLOS: [RegExp, string][] = [
  [/\bmineria\b/g, 'minería'], [/\bflora vegetacion\b/g, 'flora y vegetación'], [/\bgeologia geomorfologia\b/g, 'geología y geomorfología'],
  [/\bresiduos sustancias\b/g, 'residuos y sustancias'], [/\bcalidad aire\b/g, 'calidad del aire'], [/\bruido vibraciones\b/g, 'ruido y vibraciones'],
  [/\bvialidad transporte\b/g, 'vialidad y transporte'], [/\baguas superficiales\b/g, 'aguas superficiales'], [/\bmedio humano\b/g, 'medio humano'],
  [/\benergia\b/g, 'energía'], [/\b(\d+)% de sus/g, '$1 % de sus'],
]

export function pulirMotivo(t: string): string {
  let s = t
  for (const [rx, rep] of ARREGLOS) s = s.replace(rx, rep)
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const MINIMO = 0.3
