/**
 * Formateadores y pequeñas ayudas de presentación.
 * No acceden al DOM ni al almacenamiento.
 */

/**
 * Formatea una fecha ISO para mostrarla en la interfaz.
 * @param {string|undefined} fechaIso
 * @returns {string}
 */
export function formatearFecha(fechaIso) {
  if (!fechaIso) {
    return 'Sin fecha';
  }

  const fecha = new Date(fechaIso);

  if (Number.isNaN(fecha.getTime())) {
    return 'Sin fecha';
  }

  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(fecha);
}

/**
 * Convierte un texto en un nombre de archivo seguro.
 * @param {string} texto
 * @param {string} respaldo
 * @returns {string}
 */
export function nombreArchivoSeguro(texto, respaldo = 'mapa') {
  const limpio = String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();

  return limpio || respaldo;
}

/**
 * Formatea un porcentaje entero.
 * @param {number} valor
 * @returns {string}
 */
export function formatearPorcentaje(valor) {
  return `${Math.round(valor)} %`;
}

/**
 * Agrupa un número con separadores locales.
 * @param {number} valor
 * @returns {string}
 */
export function formatearNumero(valor) {
  return new Intl.NumberFormat('es-ES').format(valor);
}
