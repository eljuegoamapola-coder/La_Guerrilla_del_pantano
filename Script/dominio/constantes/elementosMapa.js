/**
 * Catálogo de elementos dibujados sobre el mapa que el modo juego permite
 * ocultar desde Ajustes de vista. Ocultar un elemento es solo visual: no
 * cambia el mapa, la partida ni sus reglas.
 */

export const ELEMENTOS_MAPA = Object.freeze([
  { id: 'cuadricula', nombre: 'Cuadrícula' },
  { id: 'sectores', nombre: 'Sectores (líneas y nombres)' },
  { id: 'campos_ciguenas', nombre: 'Campos de aparición de cigüeñas' },
  { id: 'ciguenas', nombre: 'Cigüeñas' },
  { id: 'ranas', nombre: 'Ranas' },
  { id: 'vegetacion', nombre: 'Vegetación' },
]);

/** @typedef {'cuadricula'|'sectores'|'campos_ciguenas'|'ciguenas'|'ranas'|'vegetacion'} IdElementoMapa */

export const IDS_ELEMENTO_MAPA = Object.freeze(ELEMENTOS_MAPA.map((elemento) => elemento.id));

/**
 * Comprueba si un identificador pertenece al catálogo de elementos del mapa.
 * @param {unknown} id
 * @returns {boolean}
 */
export function esElementoMapaValido(id) {
  return typeof id === 'string' && IDS_ELEMENTO_MAPA.includes(id);
}
