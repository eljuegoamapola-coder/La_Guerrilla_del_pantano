/**
 * Cámara 2D del lienzo: zoom y desplazamiento.
 * Trabaja en píxeles CSS de pantalla y en unidades de casilla del mapa.
 */

import {
  TAMANO_CELDA_BASE,
  ZOOM_MAXIMO,
  ZOOM_MINIMO,
} from '../../dominio/constantes/limites.js';
import { limitar } from '../../utilidades/geometria.js';

/**
 * @typedef {Object} Camara
 * @property {number} escala
 * @property {number} x Desplazamiento horizontal en píxeles de pantalla.
 * @property {number} y Desplazamiento vertical en píxeles de pantalla.
 */

/**
 * @returns {Camara}
 */
export function crearCamara() {
  return { escala: 1, x: 0, y: 0 };
}

/**
 * Centra y escala el mapa para que quepa en la vista.
 * @param {Camara} camara
 * @param {number} anchoMapa
 * @param {number} altoMapa
 * @param {number} vistaAncho
 * @param {number} vistaAlto
 * @param {number} margen
 */
export function encajarCamara(camara, anchoMapa, altoMapa, vistaAncho, vistaAlto, margen = 40) {
  if (vistaAncho <= 0 || vistaAlto <= 0 || anchoMapa <= 0 || altoMapa <= 0) {
    return;
  }

  const anchoMapaPx = anchoMapa * TAMANO_CELDA_BASE;
  const altoMapaPx = altoMapa * TAMANO_CELDA_BASE;
  const disponibleAncho = Math.max(40, vistaAncho - margen * 2);
  const disponibleAlto = Math.max(40, vistaAlto - margen * 2);
  const escala = Math.min(disponibleAncho / anchoMapaPx, disponibleAlto / altoMapaPx);

  camara.escala = limitar(escala, ZOOM_MINIMO, ZOOM_MAXIMO);
  camara.x = (vistaAncho - anchoMapaPx * camara.escala) / 2;
  camara.y = (vistaAlto - altoMapaPx * camara.escala) / 2;
}

/**
 * Desplaza la cámara.
 * @param {Camara} camara
 * @param {number} dx
 * @param {number} dy
 */
export function moverCamara(camara, dx, dy) {
  camara.x += dx;
  camara.y += dy;
}

/**
 * Aplica zoom manteniendo fijo el punto de pantalla indicado.
 * @param {Camara} camara
 * @param {number} factor
 * @param {number} puntoX
 * @param {number} puntoY
 */
export function zoomEnPunto(camara, factor, puntoX, puntoY) {
  const nuevaEscala = limitar(camara.escala * factor, ZOOM_MINIMO, ZOOM_MAXIMO);

  if (nuevaEscala === camara.escala) {
    return;
  }

  const mapaX = (puntoX - camara.x) / camara.escala;
  const mapaY = (puntoY - camara.y) / camara.escala;
  camara.escala = nuevaEscala;
  camara.x = puntoX - mapaX * nuevaEscala;
  camara.y = puntoY - mapaY * nuevaEscala;
}

/**
 * Convierte coordenadas de pantalla en casilla y fracción de casilla.
 * @param {Camara} camara
 * @param {number} px
 * @param {number} py
 * @returns {{x:number, y:number, fraccionX:number, fraccionY:number}}
 */
export function pantallaACasilla(camara, px, py) {
  const mapaX = (px - camara.x) / camara.escala / TAMANO_CELDA_BASE;
  const mapaY = (py - camara.y) / camara.escala / TAMANO_CELDA_BASE;
  const x = Math.floor(mapaX);
  const y = Math.floor(mapaY);

  return {
    x,
    y,
    fraccionX: mapaX - x,
    fraccionY: mapaY - y,
  };
}

/**
 * Convierte una posición de mapa (en casillas) a pantalla.
 * @param {Camara} camara
 * @param {number} x
 * @param {number} y
 * @returns {{x:number, y:number}}
 */
export function casillaAPantalla(camara, x, y) {
  return {
    x: camara.x + x * TAMANO_CELDA_BASE * camara.escala,
    y: camara.y + y * TAMANO_CELDA_BASE * camara.escala,
  };
}

/**
 * Indica el tamaño en pantalla de una casilla.
 * @param {Camara} camara
 * @returns {number}
 */
export function tamanoCasillaEnPantalla(camara) {
  return TAMANO_CELDA_BASE * camara.escala;
}
