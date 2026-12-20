/**
 * Reglas puras de pintado de terrenos.
 * Ninguna función modifica el documento recibido.
 */

import { esTerrenoValido } from '../constantes/terrenos.js';
import { obtenerTerrenoEn } from '../modelo/mapa.js';
import { casillaDentroDe, normalizarRectangulo } from '../../utilidades/geometria.js';

/**
 * Pinta un conjunto de casillas con un terreno.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Array<{x:number,y:number}>} celdas
 * @param {string} idTerreno
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function pintarCeldas(mapa, celdas, idTerreno) {
  if (!esTerrenoValido(idTerreno) || !Array.isArray(celdas) || celdas.length === 0) {
    return mapa;
  }

  let terrenos = null;

  for (const celda of celdas) {
    if (!celda || !casillaDentroDe(celda.x, celda.y, mapa.ancho, mapa.alto)) {
      continue;
    }

    const indice = celda.y * mapa.ancho + celda.x;

    if (mapa.terrenos[indice] === idTerreno) {
      continue;
    }

    if (!terrenos) {
      terrenos = mapa.terrenos.slice();
    }

    terrenos[indice] = idTerreno;
  }

  if (!terrenos) {
    return mapa;
  }

  // El pintado de terreno no altera la capa de spawn superpuesta.
  return { ...mapa, terrenos };
}

/**
 * Calcula el relleno por inundación de una zona con el mismo terreno.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @param {string} idTerreno
 * @returns {Array<{x:number,y:number}>}
 */
export function calcularRelleno(mapa, x, y, idTerreno) {
  if (
    !esTerrenoValido(idTerreno) ||
    !casillaDentroDe(x, y, mapa.ancho, mapa.alto)
  ) {
    return [];
  }

  const terrenoObjetivo = obtenerTerrenoEn(mapa, x, y);

  if (terrenoObjetivo === idTerreno) {
    return [];
  }

  const visitadas = new Uint8Array(mapa.ancho * mapa.alto);
  const pendientes = [[x, y]];
  const resultado = [];

  while (pendientes.length > 0) {
    const [actualX, actualY] = pendientes.pop();

    if (!casillaDentroDe(actualX, actualY, mapa.ancho, mapa.alto)) {
      continue;
    }

    const indice = actualY * mapa.ancho + actualX;

    if (visitadas[indice]) {
      continue;
    }

    visitadas[indice] = 1;

    if (mapa.terrenos[indice] !== terrenoObjetivo) {
      continue;
    }

    resultado.push({ x: actualX, y: actualY });
    pendientes.push([actualX + 1, actualY]);
    pendientes.push([actualX - 1, actualY]);
    pendientes.push([actualX, actualY + 1]);
    pendientes.push([actualX, actualY - 1]);
  }

  return resultado;
}

/**
 * Calcula la zona conexa con el mismo terreno que la casilla dada.
 * A diferencia de `calcularRelleno`, no recibe un terreno destino: sirve para
 * marcar spawns sobre una zona sin cambiar su suelo.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {Array<{x:number,y:number}>}
 */
export function calcularZonaTerreno(mapa, x, y) {
  if (!casillaDentroDe(x, y, mapa.ancho, mapa.alto)) {
    return [];
  }

  const terrenoObjetivo = obtenerTerrenoEn(mapa, x, y);
  const visitadas = new Uint8Array(mapa.ancho * mapa.alto);
  const pendientes = [[x, y]];
  const resultado = [];

  while (pendientes.length > 0) {
    const [actualX, actualY] = pendientes.pop();

    if (!casillaDentroDe(actualX, actualY, mapa.ancho, mapa.alto)) {
      continue;
    }

    const indice = actualY * mapa.ancho + actualX;

    if (visitadas[indice]) {
      continue;
    }

    visitadas[indice] = 1;

    if (mapa.terrenos[indice] !== terrenoObjetivo) {
      continue;
    }

    resultado.push({ x: actualX, y: actualY });
    pendientes.push([actualX + 1, actualY]);
    pendientes.push([actualX - 1, actualY]);
    pendientes.push([actualX, actualY + 1]);
    pendientes.push([actualX, actualY - 1]);
  }

  return resultado;
}

/**
 * Borra casillas: quita el marcador de spawn si existe; si no, devuelve la
 * casilla al terreno base. Respeta el terreno cuando solo había un spawn.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Array<{x:number,y:number}>} celdas
 * @param {string} idTerrenoBase
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function borrarCeldas(mapa, celdas, idTerrenoBase) {
  const base = esTerrenoValido(idTerrenoBase) ? idTerrenoBase : 'tierra';

  if (!Array.isArray(celdas) || celdas.length === 0) {
    return mapa;
  }

  let terrenos = null;
  let casillasSpawn = null;
  let numeros = null;

  for (const celda of celdas) {
    if (!celda || !casillaDentroDe(celda.x, celda.y, mapa.ancho, mapa.alto)) {
      continue;
    }

    const indice = celda.y * mapa.ancho + celda.x;

    if (mapa.casillasSpawn?.[indice] === true) {
      if (!casillasSpawn) {
        casillasSpawn = (mapa.casillasSpawn ?? []).slice();
      }

      casillasSpawn[indice] = false;

      if ((mapa.numerosCasillaSpawn?.[indice] ?? null) !== null) {
        if (!numeros) {
          numeros = (mapa.numerosCasillaSpawn ?? []).slice();
        }

        numeros[indice] = null;
      }

      continue;
    }

    if (mapa.terrenos[indice] !== base) {
      if (!terrenos) {
        terrenos = mapa.terrenos.slice();
      }

      terrenos[indice] = base;
    }
  }

  if (!terrenos && !casillasSpawn) {
    return mapa;
  }

  return {
    ...mapa,
    ...(terrenos ? { terrenos } : {}),
    ...(casillasSpawn ? { casillasSpawn } : {}),
    ...(numeros ? { numerosCasillaSpawn: numeros } : {}),
  };
}

/**
 * Obtiene las casillas de un rectángulo que están dentro del mapa.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {{x:number,y:number,ancho:number,alto:number}} rectangulo
 * @returns {Array<{x:number,y:number}>}
 */
export function celdasDeRectanguloEnMapa(mapa, rectangulo) {
  const normalizado = normalizarRectangulo(rectangulo);
  const celdas = [];

  const xInicio = Math.max(0, normalizado.x);
  const yInicio = Math.max(0, normalizado.y);
  const xFin = Math.min(mapa.ancho, normalizado.x + normalizado.ancho);
  const yFin = Math.min(mapa.alto, normalizado.y + normalizado.alto);

  for (let y = yInicio; y < yFin; y += 1) {
    for (let x = xInicio; x < xFin; x += 1) {
      celdas.push({ x, y });
    }
  }

  return celdas;
}
