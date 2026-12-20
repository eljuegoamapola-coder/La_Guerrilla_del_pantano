/**
 * Catálogo central de terrenos y marcadores del juego.
 * Añadir o modificar un terreno o marcador debe hacerse únicamente aquí.
 *
 * Los terrenos forman el suelo de cada casilla (`mapa.terrenos`). El spawn de
 * cigüeña ya no es un terreno: es un marcador superpuesto que se guarda aparte
 * en `mapa.casillasSpawn` y deja intacto el terreno que hay debajo.
 */

/** @typedef {'agua_poco_profunda'|'agua_profunda'|'vegetacion'|'nenufar'|'tierra'|'nido_huevos'} IdTerreno */

export const TERRENOS = Object.freeze([
  {
    id: 'agua_poco_profunda',
    nombre: 'Agua poco profunda',
    nombreCorto: 'Agua somera',
    color: '#9ed8ef',
    colorTexto: '#123f58',
    descripcion: 'Zona navegable de poca profundidad.',
  },
  {
    id: 'agua_profunda',
    nombre: 'Agua profunda',
    nombreCorto: 'Agua profunda',
    color: '#1d5f9a',
    colorTexto: '#f4f9ff',
    descripcion: 'Zona de agua profunda.',
  },
  {
    id: 'vegetacion',
    nombre: 'Vegetación',
    nombreCorto: 'Vegetación',
    color: '#3f8f4a',
    colorTexto: '#f3fff2',
    descripcion: 'Vegetación del pantano; futura zona de aparición.',
  },
  {
    id: 'nenufar',
    nombre: 'Nenúfar',
    nombreCorto: 'Nenúfar',
    color: '#f2cf4a',
    colorTexto: '#4a3a00',
    descripcion: 'Casilla de nenúfar.',
  },
  {
    id: 'tierra',
    nombre: 'Tierra',
    nombreCorto: 'Tierra',
    color: '#a97b50',
    colorTexto: '#fff8ef',
    descripcion: 'Tierra firme del pantano.',
  },
  {
    id: 'nido_huevos',
    nombre: 'Nidos de huevos',
    nombreCorto: 'Nidos',
    color: '#cf3f38',
    colorTexto: '#fff6f5',
    descripcion: 'Nido de huevos de cigüeña.',
  },
]);

/**
 * Marcador de spawn de cigüeña. Se pinta encima del terreno de la casilla y
 * no sustituye el suelo. El número de casilla se guarda en
 * `mapa.numerosCasillaSpawn`; la presencia en `mapa.casillasSpawn`.
 */
export const MARCADOR_SPAWN = Object.freeze({
  id: 'spawn_ciguena',
  nombre: 'Spawn de cigüeña',
  nombreCorto: 'Spawn',
  color: '#f5f0e6',
  colorTexto: '#24201a',
  descripcion: 'Casilla de aparición de cigüeña. Se dibuja encima del terreno.',
  tipo: 'marcador',
});

/** @type {Record<string, (typeof TERRENOS)[number]>} */
export const TERRENOS_POR_ID = Object.freeze(
  Object.fromEntries(TERRENOS.map((terreno) => [terreno.id, terreno])),
);

export const IDS_TERRENO = Object.freeze(TERRENOS.map((terreno) => terreno.id));

export const TERRENO_POR_DEFECTO = 'tierra';

/** Elementos pintables: terrenos y el marcador de spawn, en orden de paleta. */
export const ELEMENTOS_PINTADO = Object.freeze([...TERRENOS, MARCADOR_SPAWN]);

/**
 * Obtiene la definición de un terreno.
 * @param {string} id
 * @returns {(typeof TERRENOS)[number] | undefined}
 */
export function obtenerTerreno(id) {
  return TERRENOS_POR_ID[id];
}

/**
 * Comprueba si un identificador de terreno existe en el catálogo.
 * El spawn ya no es un terreno válido.
 * @param {unknown} id
 * @returns {boolean}
 */
export function esTerrenoValido(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(TERRENOS_POR_ID, id);
}

/**
 * Comprueba si un identificador corresponde al marcador de spawn.
 * @param {unknown} id
 * @returns {boolean}
 */
export function esMarcadorSpawn(id) {
  return id === MARCADOR_SPAWN.id;
}

/**
 * Comprueba si un identificador se puede pintar: terreno o marcador de spawn.
 * @param {unknown} id
 * @returns {boolean}
 */
export function esElementoPintadoValido(id) {
  return esTerrenoValido(id) || esMarcadorSpawn(id);
}

/**
 * Obtiene la definición de un elemento pintable (terreno o marcador).
 * @param {string} id
 * @returns {((typeof TERRENOS)[number] | typeof MARCADOR_SPAWN) | undefined}
 */
export function obtenerElementoPintado(id) {
  return TERRENOS_POR_ID[id] ?? (esMarcadorSpawn(id) ? MARCADOR_SPAWN : undefined);
}

/**
 * Colores disponibles para los cuadrantes. Se asignan en orden circular.
 */
export const COLORES_CUADRANTE = Object.freeze([
  '#e07a2f',
  '#2f7de0',
  '#8e44ad',
  '#16a085',
  '#c0392b',
  '#d4a017',
  '#2c3e50',
  '#7f8c8d',
]);
