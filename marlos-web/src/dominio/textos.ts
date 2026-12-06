/* Textos del backend tal como se escriben en la interfaz: sin flechas, rayas ni comillas angulares (DESIGN.md 2). */

/** "R_9→R_11" da "R_9 a R_11"; "Norte–Planta" da "Norte-Planta"; «x» da “x”. Solo para mostrar: la cita literal que
 *  se busca en la página del lector no pasa por aquí. */
export function textoLegible(t: string): string {
  return t
    .replace(/\s*(?:→|->)\s*/g, ' a ')
    .replace(/[–—]/g, '-')
    .replace(/«\s*/g, '“').replace(/\s*»/g, '”')
}

/** Rótulo de un PAS sin repetir la palabra: "148/149" y "PAS 148/149" dan "PAS 148/149". */
export function etiquetaPas(pas: string): string {
  return `PAS ${textoLegible(pas).replace(/^\s*(?:PAS\s*)+/i, '').trim()}`
}
