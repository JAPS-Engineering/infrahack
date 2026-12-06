/* Textos del Mapa y la Iteración (DESIGN.md 12). Las cifras del dibujo salen de R (geometria.json) y de sesion.json;
   aquí solo viven los textos y los pocos datos del expediente que la demo de origen no exporta, con su fuente.
   El rótulo de honestidad dice qué es de muestra y qué es real sin nombrar otra herramienta (DESIGN.md 12). */
import type { VersionMapa } from '../../dominio/iteracion'

export const HONESTIDAD = {
  largo: 'Real: geometría y cifras. Simulado: ICSARA y respuestas del titular.',
  rotulo: 'Mapa de muestra.',
  corto: 'Mapa de muestra',
  cabeza: 'Mapa de muestra. Real: geometría y cifras; simulado: ICSARA y respuestas del titular',
  iteracion: 'Iteración de muestra. Real: geometría y cifras; simulado: ICSARA y respuestas',
  iteracionCorto: 'Iteración de muestra',
}

export const VERSIONES: { v: VersionMapa; nombre: string; fecha: string; titulo: string }[] = [
  { v: 0, nombre: 'EIA', fecha: 'jun. 2024', titulo: 'EIA, jun. 2024' },
  { v: 1, nombre: 'Adenda 1', fecha: 'mar. 2025', titulo: 'Adenda 1, mar. 2025' },
  { v: 2, nombre: 'Propuesta', fecha: 'reparación sugerida', titulo: 'Propuesta de reparación' },
]

export type CapaId = 'bosque' | 'bosqueEia' | 'franja' | 'caminos' | 'reemplazados' | 'cauces' | 'zonas'

export interface Capa { id: CapaId; nombre: (v: VersionMapa) => string; detalle: (v: VersionMapa) => string; vacia?: (v: VersionMapa) => boolean }

export const CAPAS: Capa[] = [
  { id: 'bosque', nombre: () => 'Bosque nativo de preservación', detalle: (v) => `${v === 0 ? 'EIA' : 'Adenda 1'}, puntos` },
  { id: 'bosqueEia', nombre: () => 'Bosque del EIA que la Adenda no dibuja', detalle: () => 'cuenta igual: se mide contra ambas', vacia: (v) => v === 0 },
  { id: 'franja', nombre: () => 'Franja de 30 m', detalle: () => 'compromiso del titular, Cap. 1 pág. 91' },
  { id: 'caminos', nombre: (v) => (v === 0 ? 'Caminos del EIA' : 'Caminos de la Adenda 1'), detalle: (v) => (v === 0 ? 'obras del EIA original' : 'KMZ 01-15') },
  { id: 'reemplazados', nombre: () => 'Caminos del EIA reemplazados', detalle: () => 'A, B, C y D', vacia: (v) => v === 0 },
  { id: 'cauces', nombre: () => 'Red hídrica', detalle: () => 'líneas de flujo' },
  { id: 'zonas', nombre: () => 'Zonas de extracción', detalle: () => 'EIA' },
]

export const TODAS_LAS_CAPAS = new Set<CapaId>(CAPAS.map((c) => c.id))

export const FUENTE_CARTOGRAFIA = 'Cartografía pública del expediente: Anexo 1-2 del EIA y KMZ de caminos 01-15 de la Adenda 1. ' +
  'Distancias medidas entre polígonos en proyección métrica local por Argos.'

/** Datos del expediente que Argos no exporta en geometria.json ni en sesion.json. Fuente: CASO.md (3 ICSARA y 3 Adendas)
    y datos-ejemplo/2161730166/cartografia/README.md de Argos (8 de 33 caminos a menos de 30 m). */
export const EXPEDIENTE_PENCO = { rondas: 3, caminosCerca: 8, rodalEia: 'C290' }

export const AYUDA_RONDAS = 'La evaluación real tuvo 3 ICSARA y 3 Adendas; la animación las resume en 2 rondas.'
