/**
 * Serialización, exportación y normalización de plantillas.
 */

import { ESQUEMA_ACTUAL } from '../constantes/limites.js';
import { esTerrenoValido, TERRENO_POR_DEFECTO } from '../constantes/terrenos.js';
import { normalizarDocumento } from '../modelo/mapa.js';

/** Primer esquema en el que el spawn es una capa superpuesta, no un terreno. */
const ESQUEMA_SPAWN_SUPERPUESTO = 3;

/**
 * Prepara una copia exportable con la fecha de actualización al día.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function prepararParaExportar(mapa) {
  return {
    ...mapa,
    esquema: ESQUEMA_ACTUAL,
    actualizado: new Date().toISOString(),
  };
}

/**
 * Serializa un mapa como JSON legible.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {string}
 */
export function serializarDocumento(mapa) {
  return JSON.stringify(prepararParaExportar(mapa), null, 2);
}

/**
 * Convierte las casillas de spawn que antes eran un terreno en una capa
 * superpuesta. El terreno subyacente se pierde en el formato antiguo, así que
 * se restaura con el terreno base del mapa.
 * @param {Record<string, unknown>} datos
 * @returns {Record<string, unknown>}
 */
function convertirSpawnACapa(datos) {
  const ancho = Number(datos.ancho);
  const alto = Number(datos.alto);
  const terrenos = datos.terrenos;

  if (
    !Array.isArray(terrenos) ||
    !Number.isInteger(ancho) ||
    !Number.isInteger(alto) ||
    terrenos.length !== ancho * alto
  ) {
    // Dimensiones o lista inválidas: se deja que normalizarDocumento lo rechace.
    return datos;
  }

  const terrenoBase = esTerrenoValido(datos.terrenoBase)
    ? datos.terrenoBase
    : TERRENO_POR_DEFECTO;
  const casillasSpawn = new Array(terrenos.length).fill(false);
  const nuevosTerrenos = terrenos.slice();

  for (let i = 0; i < terrenos.length; i += 1) {
    if (terrenos[i] === 'spawn_ciguena') {
      casillasSpawn[i] = true;
      nuevosTerrenos[i] = terrenoBase;
    }
  }

  return { ...datos, terrenos: nuevosTerrenos, casillasSpawn };
}

/**
 * Migra documentos de esquemas anteriores.
 * @param {Record<string, unknown>} datos
 * @returns {Record<string, unknown>}
 */
export function migrarDocumento(datos) {
  const esquema = Number(datos.esquema ?? ESQUEMA_ACTUAL);

  if (!Number.isInteger(esquema) || esquema < 1) {
    throw new Error('La plantilla no indica una versión de esquema válida.');
  }

  if (esquema > ESQUEMA_ACTUAL) {
    throw new Error(
      'La plantilla pertenece a una versión más reciente del editor y no se puede abrir.',
    );
  }

  let migrado = { ...datos };

  if (esquema < ESQUEMA_SPAWN_SUPERPUESTO) {
    migrado = convertirSpawnACapa(migrado);
  }

  return { ...migrado, esquema: ESQUEMA_ACTUAL };
}

/**
 * Convierte texto JSON en un documento de mapa validado estructuralmente.
 * @param {string} texto
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function deserializarDocumento(texto) {
  let datos;

  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no contiene un JSON válido.');
  }

  if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
    throw new Error('El JSON no contiene un objeto de plantilla.');
  }

  return normalizarDocumento(migrarDocumento(datos));
}
