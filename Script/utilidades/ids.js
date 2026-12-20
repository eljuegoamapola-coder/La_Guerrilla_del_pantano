/**
 * Utilidades para generar identificadores únicos.
 * No dependen del DOM ni de ninguna otra capa del proyecto.
 */

/**
 * Genera un identificador único con un prefijo legible.
 * @param {string} prefijo
 * @returns {string}
 */
export function crearId(prefijo = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefijo}-${crypto.randomUUID()}`;
  }

  const aleatorio = Math.random().toString(36).slice(2, 10);
  const momento = Date.now().toString(36);
  return `${prefijo}-${momento}-${aleatorio}`;
}

/**
 * Comprueba si un valor parece un identificador generado por este proyecto.
 * @param {unknown} valor
 * @returns {boolean}
 */
export function esIdValido(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}
