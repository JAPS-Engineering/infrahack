/* Catálogo de organismos: color de lápiz (token CSS), sigla de la burbuja y nombre. DESIGN.md 3.1 y 4.3. */
export interface FichaOrganismo { token: string; sigla: string; nombre: string }

const CATALOGO: Record<string, FichaOrganismo> = {
  SAG: { token: '--o-sag', sigla: 'SAG', nombre: 'Servicio Agrícola y Ganadero' },
  SERNAGEOMIN: { token: '--o-sernageomin', sigla: 'SNGM', nombre: 'Servicio Nacional de Geología y Minería' },
  'SEREMI Salud': { token: '--o-salud', sigla: 'Salud', nombre: 'SEREMI de Salud' },
  DGA: { token: '--o-dga', sigla: 'DGA', nombre: 'Dirección General de Aguas' },
  DOH: { token: '--o-doh', sigla: 'DOH', nombre: 'Dirección de Obras Hidráulicas' },
  GORE: { token: '--o-gore', sigla: 'GORE', nombre: 'Gobierno Regional' },
  Municipalidad: { token: '--o-muni', sigla: 'Muni', nombre: 'Municipalidad' },
  'SEREMI MMA': { token: '--o-mma', sigla: 'MMA', nombre: 'SEREMI del Medio Ambiente' },
  CMN: { token: '--o-cmn', sigla: 'CMN', nombre: 'Consejo de Monumentos Nacionales' },
  CONAF: { token: '--o-conaf', sigla: 'CONAF', nombre: 'Corporación Nacional Forestal' },
  'SEREMI MINVU': { token: '--o-minvu', sigla: 'MINVU', nombre: 'SEREMI de Vivienda y Urbanismo' },
  'SEREMI Agricultura': { token: '--o-agri', sigla: 'Agri', nombre: 'SEREMI de Agricultura' },
  'SEREMI MOP': { token: '--o-mop', sigla: 'MOP', nombre: 'SEREMI de Obras Públicas' },
  'SEREMI Transportes': { token: '--o-transportes', sigla: 'Transp', nombre: 'SEREMI de Transportes' },
  CONADI: { token: '--o-conadi', sigla: 'CONADI', nombre: 'Corporación Nacional de Desarrollo Indígena' },
  SUBPESCA: { token: '--o-subpesca', sigla: 'SSPA', nombre: 'Subsecretaría de Pesca y Acuicultura' },
  Vialidad: { token: '--o-vialidad', sigla: 'Vial', nombre: 'Dirección de Vialidad' },
  'SEREMI Energia': { token: '--o-energia', sigla: 'Energ', nombre: 'SEREMI de Energía' },
  DIRECTEMAR: { token: '--o-directemar', sigla: 'DTMR', nombre: 'Dirección General del Territorio Marítimo' },
  'SEREMI Desarrollo Social': { token: '--o-mds', sigla: 'MDS', nombre: 'SEREMI de Desarrollo Social' },
}

export function fichaOrganismo(entidad: string): FichaOrganismo {
  return CATALOGO[entidad] ?? { token: '--o-otro', sigla: entidad.slice(0, 5), nombre: entidad }
}

/** Color como valor CSS, para estilos en línea (`background: var(--o-sag)`). */
export const colorOrganismo = (entidad: string) => `var(${fichaOrganismo(entidad).token})`

/** Nombre que se escribe en la interfaz: «SEREMI Energia» viene sin tilde desde el backend. */
export const nombreEntidad = (entidad: string) => entidad.replace('Energia', 'Energía')

/** Letra del grupo temático bajo la sigla, cuando un organismo tiene más de un agente. */
export const letraGrupo = (grupo: string) => grupo.charAt(0)

/** Nombres legibles de los grupos temáticos del backend ("linea_base_2" da "Línea de base 2"). */
const GRUPOS: Record<string, string> = {
  descripcion: 'Descripción', linea_base: 'Línea de base', impactos: 'Impactos',
  medidas_seguimiento: 'Medidas y seguimiento', normativa_pas: 'Normativa y PAS', reglas: 'Reglas',
}
export function nombreGrupo(grupo: string): string {
  const m = /^(.*?)(?:_(\d+))?$/.exec(grupo.trim())
  const base = (m?.[1] ?? grupo).toLowerCase(), n = m?.[2]
  const nombre = GRUPOS[base] ?? (base.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()))
  return n ? `${nombre} ${n}` : nombre
}
