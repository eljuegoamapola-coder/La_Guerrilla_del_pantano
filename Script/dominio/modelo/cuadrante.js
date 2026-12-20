/**
 * Modelo y reglas básicas de los cuadrantes.
 * Un cuadrante es un rectángulo alineado con la cuadrícula que puede tener
 * un nombre, un color y un número de grupo de spawn de cigüeña.
 */

import { COLORES_CUADRANTE } from '../constantes/terrenos.js';
import { crearId } from '../../utilidades/ids.js';
import { normalizarRectangulo, rectangulosSolapados } from '../../utilidades/geometria.js';

export const NUMERO_SPAWN_MINIMO = 0;
export const NUMERO_SPAWN_MAXIMO = 999;

const PATRON_COLOR_HEX = /^#[0-9a-fA-F]{6}$/;

/**
 * Normaliza un color de cuadrante. Si el valor no es un hex válido,
 * se usa un color de la paleta para evitar estilos arbitrarios.
 * @param {unknown} color
 * @param {number} indice
 * @returns {string}
 */
function normalizarColor(color, indice) {
  return typeof color === 'string' && PATRON_COLOR_HEX.test(color)
    ? color
    : COLORES_CUADRANTE[indice % COLORES_CUADRANTE.length];
}

/**
 * @typedef {Object} Cuadrante
 * @property {string} id
 * @property {string} nombre
 * @property {number|null} numeroSpawn
 * @property {string} color
 * @property {number} x
 * @property {number} y
 * @property {number} ancho
 * @property {number} alto
 */

/**
 * Normaliza el número de grupo de spawn.
 * @param {unknown} valor
 * @returns {number|null}
 */
export function normalizarNumeroSpawn(valor) {
  if (valor === null || valor === undefined || valor === '') {
    return null;
  }

  const numero = Number(valor);

  if (!Number.isFinite(numero)) {
    return null;
  }

  return Math.min(NUMERO_SPAWN_MAXIMO, Math.max(NUMERO_SPAWN_MINIMO, Math.trunc(numero)));
}

/**
 * Crea un cuadrante normalizado.
 * @param {Partial<Cuadrante>} datos
 * @param {number} indiceColor
 * @returns {Cuadrante}
 */
export function crearCuadrante(datos, indiceColor = 0) {
  const rectangulo = normalizarRectangulo({
    x: Number(datos.x) || 0,
    y: Number(datos.y) || 0,
    ancho: Number(datos.ancho) || 0,
    alto: Number(datos.alto) || 0,
  });

  return {
    id: typeof datos.id === 'string' && datos.id ? datos.id : crearId('cuadrante'),
    nombre:
      typeof datos.nombre === 'string' && datos.nombre.trim()
        ? datos.nombre.trim()
        : `Cuadrante ${indiceColor + 1}`,
    numeroSpawn: normalizarNumeroSpawn(datos.numeroSpawn),
    color: normalizarColor(datos.color, indiceColor),
    ...rectangulo,
  };
}

/**
 * Comprueba que un cuadrante está dentro del mapa y no se solapa con otros.
 * @param {Cuadrante} candidato
 * @param {Array<Cuadrante>} cuadrantes
 * @param {number} anchoMapa
 * @param {number} altoMapa
 * @param {string|null} idExcluido
 * @returns {string|null} Mensaje de error o null si es válido.
 */
export function validarCuadrante(candidato, cuadrantes, anchoMapa, altoMapa, idExcluido = null) {
  if (candidato.ancho < 1 || candidato.alto < 1) {
    return 'El cuadrante debe ocupar al menos una casilla de ancho y de alto.';
  }

  if (
    candidato.x < 0 ||
    candidato.y < 0 ||
    candidato.x + candidato.ancho > anchoMapa ||
    candidato.y + candidato.alto > altoMapa
  ) {
    return 'El cuadrante se sale de los límites del mapa.';
  }

  const solapado = cuadrantes.find(
    (cuadrante) => cuadrante.id !== idExcluido && rectangulosSolapados(candidato, cuadrante),
  );

  if (solapado) {
    return `El cuadrante se solapa con “${solapado.nombre}”.`;
  }

  return null;
}

/**
 * Devuelve el cuadrante que contiene una casilla.
 * @param {Array<Cuadrante>} cuadrantes
 * @param {number} x
 * @param {number} y
 * @returns {Cuadrante|undefined}
 */
export function cuadranteEnCasilla(cuadrantes, x, y) {
  return cuadrantes.find(
    (cuadrante) =>
      x >= cuadrante.x &&
      x < cuadrante.x + cuadrante.ancho &&
      y >= cuadrante.y &&
      y < cuadrante.y + cuadrante.alto,
  );
}

/**
 * Crea el nombre y color de un cuadrante nuevo a partir del número actual.
 * @param {Array<Cuadrante>} cuadrantes
 * @returns {{nombre:string, color:string}}
 */
export function sugerirIdentidadCuadrante(cuadrantes) {
  const indice = cuadrantes.length;
  return {
    nombre: `Cuadrante ${indice + 1}`,
    color: COLORES_CUADRANTE[indice % COLORES_CUADRANTE.length],
  };
}
