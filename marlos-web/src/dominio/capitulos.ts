/* Capítulos del ICSARA en el orden fijo del brief (DESIGN.md 5) y del backend (marlos/icsara.py). */
export const CAPITULOS_ICSARA: { clave: string; nombre: string }[] = [
  { clave: 'descripcion_proyecto', nombre: 'Descripción del proyecto' },
  { clave: 'area_influencia', nombre: 'Área de influencia' },
  { clave: 'linea_base', nombre: 'Línea de base' },
  { clave: 'normativa', nombre: 'Normativa ambiental aplicable' },
  { clave: 'pas', nombre: 'Permisos ambientales sectoriales' },
  { clave: 'art11', nombre: 'Efectos, características o circunstancias del art. 11' },
  { clave: 'prediccion_impactos', nombre: 'Predicción y evaluación de impactos' },
  { clave: 'medidas', nombre: 'Plan de medidas' },
  { clave: 'contingencias', nombre: 'Prevención de contingencias y emergencias' },
  { clave: 'seguimiento', nombre: 'Plan de seguimiento' },
  { clave: 'compromisos_voluntarios', nombre: 'Compromisos ambientales voluntarios' },
]
const EXTRA: Record<string, string> = {
  ppdr: 'Políticas, planes y programas', participacion_consulta: 'Participación ciudadana y consulta indígena',
  ficha_resumen: 'Ficha resumen', otro: 'Otros',
}
const NOMBRES = Object.fromEntries(CAPITULOS_ICSARA.map((c) => [c.clave, c.nombre]))

export const nombreCapitulo = (clave: string) => NOMBRES[clave] ?? EXTRA[clave] ?? clave.replace(/_/g, ' ')

/** Los once capítulos fijos y, al final, los extra que traiga el ICSARA. */
export function capitulosConExtra(claves: Iterable<string>): { clave: string; nombre: string }[] {
  const extra = [...new Set(claves)].filter((k) => !NOMBRES[k])
  const orden = Object.keys(EXTRA)
  const rango = (k: string) => (orden.includes(k) ? orden.indexOf(k) : orden.length)
  extra.sort((a, b) => rango(a) - rango(b))
  return [...CAPITULOS_ICSARA, ...extra.map((clave) => ({ clave, nombre: nombreCapitulo(clave) }))]
}

const COMPONENTES: Record<string, string> = {
  general: 'General', flora_vegetacion: 'Flora y vegetación', fauna: 'Fauna', suelo: 'Suelo',
  geologia_geomorfologia: 'Geología y geomorfología', aguas_superficiales: 'Aguas superficiales',
  aguas_subterraneas: 'Aguas subterráneas', hidrogeologia: 'Hidrogeología', calidad_aire: 'Calidad del aire',
  ruido_vibraciones: 'Ruido y vibraciones', residuos_sustancias: 'Residuos y sustancias', patrimonio: 'Patrimonio',
  medio_humano: 'Medio humano', paisaje: 'Paisaje', vialidad_transporte: 'Vialidad y transporte',
  area_influencia: 'Área de influencia', descripcion_proyecto: 'Descripción del proyecto',
}
export function nombreComponente(clave: string | null | undefined): string {
  if (!clave) return ''
  const t = COMPONENTES[clave] ?? clave.replace(/_/g, ' ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}

const TIPOS: Record<string, string> = {
  omision: 'omisión', insuficiencia: 'insuficiencia', inconsistencia: 'inconsistencia', metodologia: 'metodología',
  medida: 'medida', pas: 'PAS',
}
export const nombreTipo = (t: string) => TIPOS[t] ?? t
