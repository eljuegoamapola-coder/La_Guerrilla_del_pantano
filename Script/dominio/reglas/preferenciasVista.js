/**
 * Preferencias de vista del modo juego: fondo de calco, colores de terrenos y
 * elementos del mapa visibles.
 *
 * Son overrides de dibujado: no modifican la plantilla ni el catálogo de
 * terrenos. Un valor `null` o una clave ausente significan «usar el valor por
 * defecto» (la plantilla para el fondo, el catálogo para los colores y visible
 * para los elementos del mapa).
 */

import { IDS_ELEMENTO_MAPA } from '../constantes/elementosMapa.js';
import { IDS_TERRENO } from '../constantes/terrenos.js';

const HEX_CORTO = /^#([0-9a-fA-F]{3})$/;
const HEX_LARGO = /^#([0-9a-fA-F]{6})$/;

/**
 * @typedef {Object} PreferenciasVista
 * @property {boolean|null} fondoVisible `true`/`false` para forzar la visibilidad, `null` para usar la plantilla.
 * @property {number|null} fondoIntensidad Opacidad entre 0 y 1, o `null` para usar la plantilla.
 * @property {Record<string,string>} coloresTerreno Color `#rrggbb` por id de terreno; ausente = color del catálogo.
 * @property {Record<string,false>} elementosVisibles Solo contiene `false` para los elementos del mapa ocultos; ausente = visible.
 */

/**
 * Crea unas preferencias de vista sin personalizar.
 * @returns {PreferenciasVista}
 */
export function crearPreferenciasVistaIniciales() {
  return {
    fondoVisible: null,
    fondoIntensidad: null,
    coloresTerreno: {},
    elementosVisibles: {},
  };
}

/**
 * Normaliza un color hexadecimal a `#rrggbb` en minúsculas.
 * @param {unknown} valor
 * @returns {string|null}
 */
export function normalizarColorHex(valor) {
  if (typeof valor !== 'string') {
    return null;
  }

  const texto = valor.trim();
  const corto = HEX_CORTO.exec(texto);

  if (corto) {
    const expandido = corto[1]
      .split('')
      .map((caracter) => caracter + caracter)
      .join('');
    return `#${expandido.toLowerCase()}`;
  }

  if (HEX_LARGO.test(texto)) {
    return texto.toLowerCase();
  }

  return null;
}

/**
 * Normaliza la intensidad del fondo al intervalo 0–1.
 * @param {unknown} valor
 * @returns {number|null}
 */
export function normalizarIntensidadFondo(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    return null;
  }

  return Math.min(1, Math.max(0, valor));
}

/**
 * Normaliza unas preferencias de vista descartando valores no válidos o de
 * terrenos desconocidos.
 * @param {unknown} datos
 * @returns {PreferenciasVista}
 */
export function normalizarPreferenciasVista(datos) {
  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    return crearPreferenciasVistaIniciales();
  }

  const fondoVisible = typeof datos.fondoVisible === 'boolean' ? datos.fondoVisible : null;
  const fondoIntensidad = normalizarIntensidadFondo(datos.fondoIntensidad);
  const coloresTerreno = {};
  const entradaColores = datos.coloresTerreno;

  if (entradaColores && typeof entradaColores === 'object' && !Array.isArray(entradaColores)) {
    for (const idTerreno of IDS_TERRENO) {
      if (!Object.prototype.hasOwnProperty.call(entradaColores, idTerreno)) {
        continue;
      }

      const color = normalizarColorHex(entradaColores[idTerreno]);

      if (color) {
        coloresTerreno[idTerreno] = color;
      }
    }
  }

  const elementosVisibles = {};
  const entradaElementos = datos.elementosVisibles;

  if (entradaElementos && typeof entradaElementos === 'object' && !Array.isArray(entradaElementos)) {
    for (const idElemento of IDS_ELEMENTO_MAPA) {
      if (
        Object.prototype.hasOwnProperty.call(entradaElementos, idElemento) &&
        entradaElementos[idElemento] === false
      ) {
        elementosVisibles[idElemento] = false;
      }
    }
  }

  return {
    fondoVisible,
    fondoIntensidad,
    coloresTerreno,
    elementosVisibles,
  };
}
