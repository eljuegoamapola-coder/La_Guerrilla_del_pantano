/**
 * Historial de cambios del documento.
 * Guarda referencias a documentos inmutables, por lo que no es necesario
 * clonar el mapa completo en cada paso.
 */

import { MAXIMO_HISTORIAL } from '../dominio/constantes/limites.js';

/**
 * @typedef {{pasado:Array<import('../dominio/modelo/mapa.js').DocumentoMapa>, futuro:Array<import('../dominio/modelo/mapa.js').DocumentoMapa>}} Historial
 */

/**
 * @returns {Historial}
 */
export function crearHistorialVacio() {
  return { pasado: [], futuro: [] };
}

/**
 * Registra el documento anterior a un cambio.
 * @param {Historial} historial
 * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} documentoAnterior
 * @returns {Historial}
 */
export function registrarCambio(historial, documentoAnterior) {
  const pasado = [...historial.pasado, documentoAnterior];

  if (pasado.length > MAXIMO_HISTORIAL) {
    pasado.splice(0, pasado.length - MAXIMO_HISTORIAL);
  }

  return { pasado, futuro: [] };
}

/**
 * @param {Historial} historial
 * @returns {boolean}
 */
export function puedeDeshacer(historial) {
  return historial.pasado.length > 0;
}

/**
 * @param {Historial} historial
 * @returns {boolean}
 */
export function puedeRehacer(historial) {
  return historial.futuro.length > 0;
}

/**
 * Deshace el último cambio.
 * @param {Historial} historial
 * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} documentoActual
 * @returns {{historial:Historial, documento:import('../dominio/modelo/mapa.js').DocumentoMapa}|null}
 */
export function deshacerCambio(historial, documentoActual) {
  if (!puedeDeshacer(historial)) {
    return null;
  }

  const anterior = historial.pasado[historial.pasado.length - 1];

  return {
    documento: anterior,
    historial: {
      pasado: historial.pasado.slice(0, -1),
      futuro: [documentoActual, ...historial.futuro],
    },
  };
}

/**
 * Rehace el último cambio deshecho.
 * @param {Historial} historial
 * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} documentoActual
 * @returns {{historial:Historial, documento:import('../dominio/modelo/mapa.js').DocumentoMapa}|null}
 */
export function rehacerCambio(historial, documentoActual) {
  if (!puedeRehacer(historial)) {
    return null;
  }

  const siguiente = historial.futuro[0];

  return {
    documento: siguiente,
    historial: {
      pasado: [...historial.pasado, documentoActual],
      futuro: historial.futuro.slice(1),
    },
  };
}
