/**
 * Reglas de spawn de cigüeña.
 *
 * El spawn es una capa superpuesta: la casilla conserva su terreno
 * (`mapa.terrenos`) y, además, puede tener un marcador de spawn indicado por
 * `mapa.casillasSpawn`. El número de casilla se guarda en
 * `mapa.numerosCasillaSpawn`.
 *
 * Cada casilla con spawn se identifica con dos números:
 *  - número de cuadrante: posición del cuadrante en `mapa.cuadrantes` (1, 2, 3...).
 *  - número de casilla: entero incremental dentro de su cuadrante (1–999, sin duplicados).
 *
 * El número de cuadrante no se guarda: se calcula a partir del orden en la lista.
 */

import { crearIndiceCuadrantes, obtenerCuadranteDeCasilla } from './cuadrantes.js';

export const NUMERO_CASILLA_MINIMO = 1;
export const NUMERO_CASILLA_MAXIMO = 999;

function indiceDeCasilla(mapa, x, y) {
  return y * mapa.ancho + x;
}

function esNumeroCasillaValido(numero) {
  return (
    Number.isInteger(numero) &&
    numero >= NUMERO_CASILLA_MINIMO &&
    numero <= NUMERO_CASILLA_MAXIMO
  );
}

/**
 * Comprueba si una casilla tiene el marcador de spawn superpuesto.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
export function esCasillaSpawn(mapa, x, y) {
  return mapa.casillasSpawn?.[indiceDeCasilla(mapa, x, y)] === true;
}

/**
 * Devuelve el número de cuadrante (1, 2, 3...) de una casilla, o null si no tiene.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {number|null}
 */
export function numeroCuadranteDeCasilla(mapa, x, y) {
  const cuadrante = obtenerCuadranteDeCasilla(mapa, x, y);

  if (!cuadrante) {
    return null;
  }

  const indice = mapa.cuadrantes.indexOf(cuadrante);
  return indice === -1 ? null : indice + 1;
}

/**
 * Devuelve el número de casilla de spawn guardado, o null.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {number|null}
 */
export function obtenerNumeroCasillaSpawn(mapa, x, y) {
  if (!esCasillaSpawn(mapa, x, y)) {
    return null;
  }

  return mapa.numerosCasillaSpawn?.[indiceDeCasilla(mapa, x, y)] ?? null;
}

/**
 * Devuelve el identificador completo de una casilla de spawn.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {{cuadrante:number|null, casilla:number|null}|null}
 */
export function obtenerIdentificadorSpawn(mapa, x, y) {
  if (!esCasillaSpawn(mapa, x, y)) {
    return null;
  }

  return {
    cuadrante: numeroCuadranteDeCasilla(mapa, x, y),
    casilla: obtenerNumeroCasillaSpawn(mapa, x, y),
  };
}

/**
 * Máximo número de casilla usado dentro de un cuadrante, o 0 si no hay ninguno.
 * Solo cuenta casillas con el marcador de spawn superpuesto.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {import('../modelo/cuadrante.js').Cuadrante} cuadrante
 * @returns {number}
 */
function maximoNumeroEnCuadrante(mapa, cuadrante) {
  let maximo = 0;

  for (let y = cuadrante.y; y < cuadrante.y + cuadrante.alto; y += 1) {
    for (let x = cuadrante.x; x < cuadrante.x + cuadrante.ancho; x += 1) {
      if (!esCasillaSpawn(mapa, x, y)) {
        continue;
      }

      const numero = mapa.numerosCasillaSpawn?.[indiceDeCasilla(mapa, x, y)] ?? null;

      if (numero !== null && numero > maximo) {
        maximo = numero;
      }
    }
  }

  return maximo;
}

/**
 * Siguiente número de casilla (máximo + 1) dentro de un cuadrante.
 * Devuelve null si se ha agotado el rango 1–999.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {import('../modelo/cuadrante.js').Cuadrante} cuadrante
 * @returns {number|null}
 */
export function siguienteNumeroCasilla(mapa, cuadrante) {
  const maximo = maximoNumeroEnCuadrante(mapa, cuadrante);
  return maximo >= NUMERO_CASILLA_MAXIMO ? null : maximo + 1;
}

/**
 * Añade el marcador de spawn a un conjunto de casillas, sin tocar su terreno.
 * Las casillas nuevas reciben el siguiente número de su cuadrante; las que ya
 * eran spawn conservan su número.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Array<{x:number,y:number}>} celdas
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function marcarCasillasSpawn(mapa, celdas) {
  if (!Array.isArray(celdas) || celdas.length === 0) {
    return mapa;
  }

  const indicesCuadrantes = crearIndiceCuadrantes(mapa);
  const siguientePorCuadrante = new Map();
  let casillasSpawn = null;
  let numeros = null;

  for (const celda of celdas) {
    if (!celda) {
      continue;
    }

    const x = celda.x;
    const y = celda.y;

    if (x < 0 || y < 0 || x >= mapa.ancho || y >= mapa.alto) {
      continue;
    }

    const indice = indiceDeCasilla(mapa, x, y);
    const yaMarcada = (casillasSpawn ?? mapa.casillasSpawn)?.[indice] === true;

    if (yaMarcada) {
      continue;
    }

    if (!casillasSpawn) {
      casillasSpawn = (mapa.casillasSpawn ?? []).slice();
    }

    casillasSpawn[indice] = true;

    const posicionCuadrante = indicesCuadrantes[indice];

    if (posicionCuadrante < 0) {
      if (!numeros) {
        numeros = (mapa.numerosCasillaSpawn ?? []).slice();
      }

      numeros[indice] = null;
      continue;
    }

    let siguiente = siguientePorCuadrante.get(posicionCuadrante);

    if (siguiente === undefined) {
      const cuadrante = mapa.cuadrantes[posicionCuadrante];
      siguiente = siguienteNumeroCasilla(mapa, cuadrante);
      siguientePorCuadrante.set(posicionCuadrante, siguiente === null ? null : siguiente + 1);
    } else if (siguiente !== null) {
      siguientePorCuadrante.set(posicionCuadrante, siguiente + 1);
    }

    if (!numeros) {
      numeros = (mapa.numerosCasillaSpawn ?? []).slice();
    }

    numeros[indice] = siguiente;
  }

  if (!casillasSpawn) {
    return mapa;
  }

  return {
    ...mapa,
    casillasSpawn,
    numerosCasillaSpawn: numeros ?? mapa.numerosCasillaSpawn,
  };
}

/**
 * Quita el marcador de spawn de un conjunto de casillas, conservando su terreno.
 * También limpia el número de casilla asociado.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Array<{x:number,y:number}>} celdas
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function quitarCasillasSpawn(mapa, celdas) {
  if (!Array.isArray(celdas) || celdas.length === 0) {
    return mapa;
  }

  let casillasSpawn = null;
  let numeros = null;

  for (const celda of celdas) {
    if (!celda) {
      continue;
    }

    const x = celda.x;
    const y = celda.y;

    if (x < 0 || y < 0 || x >= mapa.ancho || y >= mapa.alto) {
      continue;
    }

    const indice = indiceDeCasilla(mapa, x, y);

    if (mapa.casillasSpawn?.[indice] !== true) {
      continue;
    }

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
  }

  if (!casillasSpawn) {
    return mapa;
  }

  return {
    ...mapa,
    casillasSpawn,
    numerosCasillaSpawn: numeros ?? mapa.numerosCasillaSpawn,
  };
}

/**
 * Reconciliar la numeración de casillas de spawn con el estado actual del mapa:
 * - Limpia números de casillas que ya no son spawn o que están fuera de cuadrante.
 * - Rellena con máximo + 1 las casillas de spawn pendientes dentro de un cuadrante.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {import('../modelo/mapa.js').DocumentoMapa}
 */
export function reconciliarNumeracionSpawns(mapa) {
  const total = mapa.ancho * mapa.alto;
  const indices = crearIndiceCuadrantes(mapa);

  // Máximo actual por cuadrante.
  const maximos = new Map();

  for (let i = 0; i < total; i += 1) {
    if (mapa.casillasSpawn?.[i] !== true) {
      continue;
    }

    const numero = mapa.numerosCasillaSpawn?.[i] ?? null;

    if (numero === null) {
      continue;
    }

    const posicion = indices[i];

    if (posicion < 0) {
      continue;
    }

    if (numero > (maximos.get(posicion) ?? 0)) {
      maximos.set(posicion, numero);
    }
  }

  let numeros = null;

  for (let i = 0; i < total; i += 1) {
    const esSpawn = mapa.casillasSpawn?.[i] === true;
    const numero = mapa.numerosCasillaSpawn?.[i] ?? null;

    if (!esSpawn) {
      if (numero !== null) {
        if (!numeros) {
          numeros = (mapa.numerosCasillaSpawn ?? []).slice();
        }

        numeros[i] = null;
      }

      continue;
    }

    const posicion = indices[i];

    if (posicion < 0) {
      if (numero !== null) {
        if (!numeros) {
          numeros = (mapa.numerosCasillaSpawn ?? []).slice();
        }

        numeros[i] = null;
      }

      continue;
    }

    if (numero !== null) {
      continue;
    }

    let siguiente = maximos.get(posicion) ?? 0;

    if (siguiente >= NUMERO_CASILLA_MAXIMO) {
      continue; // Sin hueco disponible: se mantiene pendiente.
    }

    siguiente += 1;
    maximos.set(posicion, siguiente);

    if (!numeros) {
      numeros = (mapa.numerosCasillaSpawn ?? []).slice();
    }

    numeros[i] = siguiente;
  }

  if (!numeros) {
    return mapa;
  }

  return { ...mapa, numerosCasillaSpawn: numeros };
}

/**
 * Actualiza el número de casilla de spawn manualmente, validando el rango y los duplicados.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @param {number} numero
 * @returns {{ok:true, mapa:import('../modelo/mapa.js').DocumentoMapa, numero:number}|{ok:false, error:string, mapa:import('../modelo/mapa.js').DocumentoMapa}}
 */
export function actualizarNumeroCasillaSpawn(mapa, x, y, numero) {
  if (x < 0 || y < 0 || x >= mapa.ancho || y >= mapa.alto) {
    return { ok: false, error: 'La casilla está fuera del mapa.', mapa };
  }

  if (!esCasillaSpawn(mapa, x, y)) {
    return { ok: false, error: 'Solo las casillas de spawn tienen número de casilla.', mapa };
  }

  if (!obtenerCuadranteDeCasilla(mapa, x, y)) {
    return { ok: false, error: 'La casilla no está dentro de un cuadrante.', mapa };
  }

  if (!esNumeroCasillaValido(numero)) {
    return {
      ok: false,
      error: `El número de casilla debe ser un entero entre ${NUMERO_CASILLA_MINIMO} y ${NUMERO_CASILLA_MAXIMO}.`,
      mapa,
    };
  }

  const indiceObjetivo = indiceDeCasilla(mapa, x, y);
  const indices = crearIndiceCuadrantes(mapa);
  const posicionObjetivo = indices[indiceObjetivo];

  for (let i = 0; i < mapa.terrenos.length; i += 1) {
    if (i === indiceObjetivo || mapa.casillasSpawn?.[i] !== true) {
      continue;
    }

    if (indices[i] !== posicionObjetivo) {
      continue;
    }

    if ((mapa.numerosCasillaSpawn?.[i] ?? null) === numero) {
      return {
        ok: false,
        error: `El número ${numero} ya está usado en este cuadrante.`,
        mapa,
      };
    }
  }

  const numeros = (mapa.numerosCasillaSpawn ?? []).slice();
  numeros[indiceObjetivo] = numero;

  return { ok: true, mapa: { ...mapa, numerosCasillaSpawn: numeros }, numero };
}

/**
 * Cuenta las casillas de spawn y detecta casos problemáticos.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {{total:number, fueraDeCuadrante:number, sinNumero:number, sinNumeroCasilla:number, duplicadasCasilla:number, grupos:Map<number, number>}}
 */
export function analizarSpawns(mapa) {
  let total = 0;
  let fueraDeCuadrante = 0;
  let sinNumero = 0;
  let sinNumeroCasilla = 0;
  let duplicadasCasilla = 0;
  /** @type {Map<number, number>} */
  const grupos = new Map();
  /** @type {Map<number, Map<number, number>>} */
  const numerosPorCuadrante = new Map();

  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      if (!esCasillaSpawn(mapa, x, y)) {
        continue;
      }

      total += 1;
      const cuadrante = obtenerCuadranteDeCasilla(mapa, x, y);

      if (!cuadrante) {
        fueraDeCuadrante += 1;
        continue;
      }

      if (cuadrante.numeroSpawn === null) {
        sinNumero += 1;
      } else {
        grupos.set(cuadrante.numeroSpawn, (grupos.get(cuadrante.numeroSpawn) ?? 0) + 1);
      }

      const posicion = mapa.cuadrantes.indexOf(cuadrante);
      const numeroCasilla = mapa.numerosCasillaSpawn?.[indiceDeCasilla(mapa, x, y)] ?? null;

      if (numeroCasilla === null) {
        sinNumeroCasilla += 1;
        continue;
      }

      const conteos = numerosPorCuadrante.get(posicion) ?? new Map();
      conteos.set(numeroCasilla, (conteos.get(numeroCasilla) ?? 0) + 1);
      numerosPorCuadrante.set(posicion, conteos);
    }
  }

  for (const conteos of numerosPorCuadrante.values()) {
    for (const cuenta of conteos.values()) {
      if (cuenta > 1) {
        duplicadasCasilla += cuenta;
      }
    }
  }

  return {
    total,
    fueraDeCuadrante,
    sinNumero,
    sinNumeroCasilla,
    duplicadasCasilla,
    grupos,
  };
}
