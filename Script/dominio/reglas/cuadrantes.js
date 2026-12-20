/**
 * Reglas puras de cuadrantes: creación, edición, división, generación de
 * rejillas y cálculo de cobertura.
 */

import {
  crearCuadrante,
  cuadranteEnCasilla,
  validarCuadrante,
} from '../modelo/cuadrante.js';
import {
  COLORES_CUADRANTE,
} from '../constantes/terrenos.js';
import { MAXIMO_CUADRANTES_REJILLA } from '../constantes/limites.js';
import { crearId } from '../../utilidades/ids.js';

/**
 * @typedef {{ok:true, mapa:import('../modelo/mapa.js').DocumentoMapa, cuadrante?:import('../modelo/cuadrante.js').Cuadrante}} CuadranteOk
 * @typedef {{ok:false, error:string, mapa:import('../modelo/mapa.js').DocumentoMapa}} CuadranteError
 */

/**
 * Añade un cuadrante al mapa si cumple las reglas.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Partial<import('../modelo/cuadrante.js').Cuadrante>} datos
 * @returns {CuadranteOk|CuadranteError}
 */
export function agregarCuadrante(mapa, datos) {
  const candidato = crearCuadrante(datos, mapa.cuadrantes.length);
  const error = validarCuadrante(candidato, mapa.cuadrantes, mapa.ancho, mapa.alto);

  if (error) {
    return { ok: false, error, mapa };
  }

  return {
    ok: true,
    mapa: { ...mapa, cuadrantes: [...mapa.cuadrantes, candidato] },
    cuadrante: candidato,
  };
}

/**
 * Actualiza un cuadrante existente y valida el resultado.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {string} idCuadrante
 * @param {Partial<import('../modelo/cuadrante.js').Cuadrante>} cambios
 * @returns {CuadranteOk|CuadranteError}
 */
export function actualizarCuadrante(mapa, idCuadrante, cambios) {
  const original = mapa.cuadrantes.find((cuadrante) => cuadrante.id === idCuadrante);

  if (!original) {
    return { ok: false, error: 'El cuadrante ya no existe.', mapa };
  }

  const actualizado = crearCuadrante(
    {
      ...original,
      ...cambios,
      id: original.id,
    },
    mapa.cuadrantes.indexOf(original),
  );

  const error = validarCuadrante(
    actualizado,
    mapa.cuadrantes,
    mapa.ancho,
    mapa.alto,
    idCuadrante,
  );

  if (error) {
    return { ok: false, error, mapa };
  }

  const cuadrantes = mapa.cuadrantes.map((cuadrante) =>
    cuadrante.id === idCuadrante ? actualizado : cuadrante,
  );

  return {
    ok: true,
    mapa: { ...mapa, cuadrantes },
    cuadrante: actualizado,
  };
}

/**
 * Elimina un cuadrante.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {string} idCuadrante
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function eliminarCuadrante(mapa, idCuadrante) {
  if (!mapa.cuadrantes.some((cuadrante) => cuadrante.id === idCuadrante)) {
    return mapa;
  }

  return {
    ...mapa,
    cuadrantes: mapa.cuadrantes.filter((cuadrante) => cuadrante.id !== idCuadrante),
  };
}

/**
 * Divide un cuadrante en dos mitades.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {string} idCuadrante
 * @param {'horizontal'|'vertical'} orientacion
 * @returns {CuadranteOk|CuadranteError}
 */
export function dividirCuadrante(mapa, idCuadrante, orientacion) {
  const indice = mapa.cuadrantes.findIndex((cuadrante) => cuadrante.id === idCuadrante);

  if (indice === -1) {
    return { ok: false, error: 'El cuadrante ya no existe.', mapa };
  }

  const original = mapa.cuadrantes[indice];
  const horizontal = orientacion === 'horizontal';

  if (horizontal && original.alto < 2) {
    return { ok: false, error: 'El cuadrante es demasiado bajo para dividirlo.', mapa };
  }

  if (!horizontal && original.ancho < 2) {
    return { ok: false, error: 'El cuadrante es demasiado estrecho para dividirlo.', mapa };
  }

  const primero = horizontal
    ? {
        ...original,
        nombre: `${original.nombre} A`,
        alto: Math.floor(original.alto / 2),
      }
    : {
        ...original,
        nombre: `${original.nombre} A`,
        ancho: Math.floor(original.ancho / 2),
      };

  const segundo = horizontal
    ? {
        ...original,
        id: crearId('cuadrante'),
        nombre: `${original.nombre} B`,
        y: original.y + primero.alto,
        alto: original.alto - primero.alto,
      }
    : {
        ...original,
        id: crearId('cuadrante'),
        nombre: `${original.nombre} B`,
        x: original.x + primero.ancho,
        ancho: original.ancho - primero.ancho,
      };

  const cuadrantes = [...mapa.cuadrantes];
  cuadrantes.splice(indice, 1, primero, segundo);

  return {
    ok: true,
    mapa: { ...mapa, cuadrantes },
    cuadrante: primero,
  };
}

/**
 * Reemplaza los cuadrantes por una rejilla completa de filas × columnas.
 * Reparte los restos de tamaño entre las primeras filas y columnas para
 * cubrir el mapa sin huecos.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} filas
 * @param {number} columnas
 * @returns {CuadranteOk|CuadranteError}
 */
export function generarCuadrantesRejilla(mapa, filas, columnas) {
  const filasEnteras = Math.trunc(Number(filas));
  const columnasEnteras = Math.trunc(Number(columnas));

  if (
    !Number.isInteger(filasEnteras) ||
    !Number.isInteger(columnasEnteras) ||
    filasEnteras < 1 ||
    columnasEnteras < 1 ||
    filasEnteras > 100 ||
    columnasEnteras > 100
  ) {
    return { ok: false, error: 'Indica filas y columnas válidas (1–100).', mapa };
  }

  if (filasEnteras > mapa.alto || columnasEnteras > mapa.ancho) {
    return {
      ok: false,
      error: 'No puede haber más filas o columnas que casillas tiene el mapa.',
      mapa,
    };
  }

  if (filasEnteras * columnasEnteras > MAXIMO_CUADRANTES_REJILLA) {
    return {
      ok: false,
      error: `La rejilla no puede superar ${MAXIMO_CUADRANTES_REJILLA} cuadrantes de una vez.`,
      mapa,
    };
  }

  const alturas = repartir(mapa.alto, filasEnteras);
  const anchuras = repartir(mapa.ancho, columnasEnteras);
  const cuadrantes = [];
  let posicionY = 0;
  let indice = 0;

  for (let fila = 0; fila < filasEnteras; fila += 1) {
    let posicionX = 0;

    for (let columna = 0; columna < columnasEnteras; columna += 1) {
      cuadrantes.push(
        crearCuadrante(
          {
            nombre: `Cuadrante ${indice + 1}`,
            color: COLORES_CUADRANTE[indice % COLORES_CUADRANTE.length],
            numeroSpawn: null,
            x: posicionX,
            y: posicionY,
            ancho: anchuras[columna],
            alto: alturas[fila],
          },
          indice,
        ),
      );

      posicionX += anchuras[columna];
      indice += 1;
    }

    posicionY += alturas[fila];
  }

  return {
    ok: true,
    mapa: { ...mapa, cuadrantes },
    cuadrante: cuadrantes[0],
  };
}

/**
 * Reparte un total en partes enteras lo más iguales posible.
 * @param {number} total
 * @param {number} partes
 * @returns {number[]}
 */
function repartir(total, partes) {
  const base = Math.floor(total / partes);
  const resto = total % partes;
  return Array.from({ length: partes }, (_, indice) => base + (indice < resto ? 1 : 0));
}

/**
 * Crea una matriz que indica qué cuadrante ocupa cada casilla.
 * En caso de solape gana el último cuadrante.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {Int32Array}
 */
export function crearIndiceCuadrantes(mapa) {
  const indice = new Int32Array(mapa.ancho * mapa.alto);
  indice.fill(-1);

  mapa.cuadrantes.forEach((cuadrante, posicion) => {
    for (let y = cuadrante.y; y < cuadrante.y + cuadrante.alto; y += 1) {
      for (let x = cuadrante.x; x < cuadrante.x + cuadrante.ancho; x += 1) {
        if (x >= 0 && y >= 0 && x < mapa.ancho && y < mapa.alto) {
          indice[y * mapa.ancho + x] = posicion;
        }
      }
    }
  });

  return indice;
}

/**
 * Obtiene el cuadrante de una casilla.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {import('../modelo/cuadrante.js').Cuadrante|undefined}
 */
export function obtenerCuadranteDeCasilla(mapa, x, y) {
  return cuadranteEnCasilla(mapa.cuadrantes, x, y);
}

/**
 * Calcula cuántas veces está cubierta cada casilla.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {{conteo:Uint8Array, sinCubrir:number, solapadas:number, total:number}}
 */
export function calcularCobertura(mapa) {
  const conteo = new Uint8Array(mapa.ancho * mapa.alto);

  for (const cuadrante of mapa.cuadrantes) {
    for (let y = cuadrante.y; y < cuadrante.y + cuadrante.alto; y += 1) {
      for (let x = cuadrante.x; x < cuadrante.x + cuadrante.ancho; x += 1) {
        if (x >= 0 && y >= 0 && x < mapa.ancho && y < mapa.alto) {
          const indice = y * mapa.ancho + x;
          conteo[indice] = Math.min(255, conteo[indice] + 1);
        }
      }
    }
  }

  let sinCubrir = 0;
  let solapadas = 0;

  for (const veces of conteo) {
    if (veces === 0) {
      sinCubrir += 1;
    } else if (veces > 1) {
      solapadas += 1;
    }
  }

  return {
    conteo,
    sinCubrir,
    solapadas,
    total: mapa.ancho * mapa.alto,
  };
}
