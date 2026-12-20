/**
 * Modelo principal de una plantilla de mapa.
 * El documento es inmutable: todas las operaciones devuelven un documento nuevo
 * y comparten las partes que no han cambiado.
 */

import {
  ESQUEMA_ACTUAL,
  DIMENSION_MAXIMA,
  DIMENSION_MINIMA,
} from '../constantes/limites.js';
import { esTerrenoValido, TERRENO_POR_DEFECTO } from '../constantes/terrenos.js';
import { crearFondoPredeterminado, normalizarFondo } from './fondo.js';
import { crearCuadrante } from './cuadrante.js';
import { crearId } from '../../utilidades/ids.js';

/**
 * @typedef {Object} DocumentoMapa
 * @property {number} esquema
 * @property {string} id
 * @property {string} nombre
 * @property {string} descripcion
 * @property {number} ancho
 * @property {number} alto
 * @property {string} terrenoBase
 * @property {string[]} terrenos
 * @property {boolean[]} casillasSpawn
 * @property {Array<number|null>} numerosCasillaSpawn
 * @property {import('./cuadrante.js').Cuadrante[]} cuadrantes
 * @property {import('./fondo.js').Fondo} fondo
 * @property {string} creado
 * @property {string} actualizado
 */

/**
 * Comprueba que una dimensión es válida para el editor.
 * @param {unknown} valor
 * @returns {boolean}
 */
export function esDimensionValida(valor) {
  const numero = Number(valor);
  return (
    Number.isInteger(numero) && numero >= DIMENSION_MINIMA && numero <= DIMENSION_MAXIMA
  );
}

/**
 * Crea un documento de mapa nuevo.
 * @param {{nombre?:string, ancho:number, alto:number, terrenoBase?:string, descripcion?:string}} opciones
 * @returns {DocumentoMapa}
 */
export function crearDocumentoMapa(opciones) {
  const ancho = Number(opciones.ancho);
  const alto = Number(opciones.alto);

  if (!esDimensionValida(ancho) || !esDimensionValida(alto)) {
    throw new Error(
      `El ancho y el alto deben ser números enteros entre ${DIMENSION_MINIMA} y ${DIMENSION_MAXIMA}.`,
    );
  }

  const terrenoBase = esTerrenoValido(opciones.terrenoBase)
    ? opciones.terrenoBase
    : TERRENO_POR_DEFECTO;
  const nombre = String(opciones.nombre ?? '').trim() || 'Mapa sin título';
  const ahora = new Date().toISOString();

  return {
    esquema: ESQUEMA_ACTUAL,
    id: crearId('mapa'),
    nombre,
    descripcion: String(opciones.descripcion ?? ''),
    ancho,
    alto,
    terrenoBase,
    terrenos: Array(ancho * alto).fill(terrenoBase),
    casillasSpawn: Array(ancho * alto).fill(false),
    numerosCasillaSpawn: Array(ancho * alto).fill(null),
    cuadrantes: [],
    fondo: { ...crearFondoPredeterminado(), anchoCeldas: ancho },
    creado: ahora,
    actualizado: ahora,
  };
}

/**
 * Obtiene el índice plano de una casilla.
 * @param {number} x
 * @param {number} y
 * @param {number} ancho
 * @returns {number}
 */
export function indiceCasilla(x, y, ancho) {
  return y * ancho + x;
}

/**
 * Devuelve el terreno de una casilla.
 * @param {DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {string}
 */
export function obtenerTerrenoEn(mapa, x, y) {
  return mapa.terrenos[indiceCasilla(x, y, mapa.ancho)];
}

/**
 * Normaliza la lista plana de números de casilla de spawn.
 * Si el campo no existe (esquema anterior) se rellena con null.
 * @param {Record<string, unknown>} datos
 * @param {number} ancho
 * @param {number} alto
 * @returns {Array<number|null>}
 */
function normalizarNumerosCasillaSpawn(datos, ancho, alto) {
  const total = ancho * alto;
  const entrada = datos.numerosCasillaSpawn;

  if (entrada === undefined || entrada === null) {
    return Array(total).fill(null);
  }

  if (!Array.isArray(entrada) || entrada.length !== total) {
    throw new Error('La lista de números de casilla de spawn no coincide con el tamaño del mapa.');
  }

  return entrada.map((valor) => {
    const numero = Number(valor);
    return Number.isInteger(numero) && numero >= 1 && numero <= 999 ? numero : null;
  });
}

/**
 * Normaliza la lista plana de presencia de spawn.
 * Si el campo no existe (esquema anterior sin migrar) se rellena con false.
 * @param {Record<string, unknown>} datos
 * @param {number} ancho
 * @param {number} alto
 * @returns {boolean[]}
 */
function normalizarCasillasSpawn(datos, ancho, alto) {
  const total = ancho * alto;
  const entrada = datos.casillasSpawn;

  if (entrada === undefined || entrada === null) {
    return Array(total).fill(false);
  }

  if (!Array.isArray(entrada) || entrada.length !== total) {
    throw new Error('La lista de casillas de spawn no coincide con el tamaño del mapa.');
  }

  return entrada.map((valor) => Boolean(valor));
}

/**
 * Construye la estructura de un documento normalizado a partir de datos externos.
 * No valida la cobertura de cuadrantes; esa comprobación corresponde a las reglas.
 * @param {Record<string, unknown>} datos
 * @returns {DocumentoMapa}
 */
export function normalizarDocumento(datos) {
  if (!datos || typeof datos !== 'object') {
    throw new Error('El archivo no contiene un objeto de mapa válido.');
  }

  const ancho = Number(datos.ancho);
  const alto = Number(datos.alto);

  if (!esDimensionValida(ancho) || !esDimensionValida(alto)) {
    throw new Error(
      `Las dimensiones del mapa deben estar entre ${DIMENSION_MINIMA} y ${DIMENSION_MAXIMA}.`,
    );
  }

  if (!Array.isArray(datos.terrenos) || datos.terrenos.length !== ancho * alto) {
    throw new Error('La lista de terrenos no coincide con el tamaño del mapa.');
  }

  for (const terreno of datos.terrenos) {
    if (!esTerrenoValido(terreno)) {
      throw new Error(`La plantilla contiene un terreno desconocido: ${String(terreno)}.`);
    }
  }

  const cuadrantesEntrada = Array.isArray(datos.cuadrantes) ? datos.cuadrantes : [];
  const cuadrantes = cuadrantesEntrada.map((cuadrante, indice) => {
    if (!cuadrante || typeof cuadrante !== 'object') {
      throw new Error(`El cuadrante ${indice + 1} no es válido.`);
    }

    const normalizado = crearCuadrante(
      {
        id: cuadrante.id,
        nombre: cuadrante.nombre,
        numeroSpawn: cuadrante.numeroSpawn,
        color: cuadrante.color,
        x: Number(cuadrante.x),
        y: Number(cuadrante.y),
        ancho: Number(cuadrante.ancho),
        alto: Number(cuadrante.alto),
      },
      indice,
    );

    if (normalizado.ancho < 1 || normalizado.alto < 1) {
      throw new Error(`El cuadrante “${normalizado.nombre}” no tiene dimensiones válidas.`);
    }

    if (
      normalizado.x < 0 ||
      normalizado.y < 0 ||
      normalizado.x + normalizado.ancho > ancho ||
      normalizado.y + normalizado.alto > alto
    ) {
      throw new Error(`El cuadrante “${normalizado.nombre}” se sale del mapa.`);
    }

    return normalizado;
  });

  const idsCuadrantes = new Set();

  for (const cuadrante of cuadrantes) {
    if (idsCuadrantes.has(cuadrante.id)) {
      throw new Error(`La plantilla contiene dos cuadrantes con el mismo identificador.`);
    }

    idsCuadrantes.add(cuadrante.id);
  }

  const ahora = new Date().toISOString();
  const casillasSpawn = normalizarCasillasSpawn(datos, ancho, alto);
  const numerosCasillaSpawn = normalizarNumerosCasillaSpawn(datos, ancho, alto);

  // Un número de casilla solo puede existir donde hay un spawn superpuesto.
  for (let i = 0; i < casillasSpawn.length; i += 1) {
    if (!casillasSpawn[i] && numerosCasillaSpawn[i] !== null) {
      numerosCasillaSpawn[i] = null;
    }
  }

  return {
    esquema: Number(datos.esquema) || ESQUEMA_ACTUAL,
    id: typeof datos.id === 'string' && datos.id ? datos.id : crearId('mapa'),
    nombre: String(datos.nombre ?? '').trim() || 'Mapa sin título',
    descripcion: String(datos.descripcion ?? ''),
    ancho,
    alto,
    terrenoBase: esTerrenoValido(datos.terrenoBase) ? datos.terrenoBase : TERRENO_POR_DEFECTO,
    terrenos: [...datos.terrenos],
    casillasSpawn,
    numerosCasillaSpawn,
    cuadrantes,
    fondo: normalizarFondo(
      /** @type {Partial<import('./fondo.js').Fondo>|undefined} */ (datos.fondo),
      ancho,
    ),
    creado: typeof datos.creado === 'string' ? datos.creado : ahora,
    actualizado: typeof datos.actualizado === 'string' ? datos.actualizado : ahora,
  };
}
