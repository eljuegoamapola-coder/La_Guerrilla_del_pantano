/**
 * Reglas comunes de movimiento y visión de las cigüeñas.
 *
 * - Visión: radio de 3 casillas en los 8 lados (cuadrado 7×7). En esta fase
 *   no hay objetivos ni interacciones: las cigüeñas siempre vuelan hacia
 *   delante en su dirección.
 * - Movimiento: hasta 3 puntos de movimiento. Cada paso intenta avanzar
 *   recta en la dirección de la cigüeña; si está bloqueado, prueba un paso
 *   lateral por un lado aleatorio y, si también lo está, por el otro.
 * - La dirección no cambia al bordear: la cigüeña retoma su rumbo en el
 *   siguiente paso.
 * - Obstáculos: terreno «Vegetación», fichas de vegetación y otras cigüeñas.
 *   El agua profunda se vuela por zonas: entrar cuesta 1 y salir cuesta 1;
 *   los pasos entre dos casillas de agua profunda son gratis, así que un lago
 *   se cruza con 1 + 1 sin recorrerlo casilla por casilla. Si el turno acaba
 *   sobre agua profunda, la cigüeña queda en la última casilla de agua de su
 *   rumbo (junto a la orilla si el salto cuesta y no le quedan puntos) y al
 *   siguiente turno sale y sigue moviéndose.
 * - Bordes: al salir por un borde reaparece por el opuesto en la misma
 *   fila/columna; si esa casilla está bloqueada, en la casilla libre más
 *   cercana de ese borde.
 * - Las cigüeñas se mueven por orden de aparición; cada una planifica con las
 *   anteriores ya en su destino y las posteriores aún en su casilla actual.
 *   Así nunca comparten casilla y la previsualización coincide con el
 *   movimiento real.
 */

import {
  DIRECCION_CIGUENA_POR_DEFECTO,
  esDireccionCiguenaValida,
} from '../constantes/tiposCiguena.js';

/** Puntos de movimiento máximos que puede gastar una cigüeña en su turno. */
export const MOVIMIENTOS_CIGUENA = 3;

/** Radio de visión en casillas en los 8 lados (cuadrado de 7×7). */
export const VISION_CIGUENA_CASILLAS = 3;

/** Terreno del mapa que bloquea el paso de las cigüeñas. */
export const TERRENO_OBSTACULO_CIGUENA = 'vegetacion';

/** Terreno de agua profunda: sobrevolarla entre dos casillas de agua es gratis. */
export const TERRENO_AGUA_PROFUNDA_CIGUENA = 'agua_profunda';

const DELTAS = Object.freeze({
  n: Object.freeze({ x: 0, y: -1 }),
  e: Object.freeze({ x: 1, y: 0 }),
  s: Object.freeze({ x: 0, y: 1 }),
  o: Object.freeze({ x: -1, y: 0 }),
});

const GIRO_IZQUIERDA = Object.freeze({ n: 'o', e: 'n', s: 'e', o: 's' });
const GIRO_DERECHA = Object.freeze({ n: 'e', e: 's', s: 'o', o: 'n' });

/**
 * @param {number} x
 * @param {number} y
 * @returns {string}
 */
function clave(x, y) {
  return `${x},${y}`;
}

/**
 * Comprueba si una cigüeña puede ocupar una casilla (sin salir del mapa).
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Set<string>} ocupadas Casillas ocupadas por otras cigüeñas.
 * @param {Set<string>} bloqueadas Casillas con ficha de vegetación.
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
function casillaBloqueada(mapa, ocupadas, bloqueadas, x, y) {
  if (x < 0 || y < 0 || x >= mapa.ancho || y >= mapa.alto) {
    return true;
  }

  if (ocupadas.has(clave(x, y)) || bloqueadas.has(clave(x, y))) {
    return true;
  }

  return mapa.terrenos[y * mapa.ancho + x] === TERRENO_OBSTACULO_CIGUENA;
}

/**
 * Busca la casilla libre más cercana a `posicion` sobre un borde del mapa,
 * alternando hacia un lado y hacia el otro.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Set<string>} ocupadas
 * @param {Set<string>} bloqueadas
 * @param {'izquierda'|'derecha'|'arriba'|'abajo'} borde
 * @param {number} posicion Fila o columna equivalente en el borde.
 * @returns {{x:number, y:number}|null}
 */
function buscarHuecoEnBorde(mapa, ocupadas, bloqueadas, borde, posicion) {
  const vertical = borde === 'izquierda' || borde === 'derecha';
  const largo = vertical ? mapa.alto : mapa.ancho;
  const base = Math.min(Math.max(Math.trunc(posicion), 0), largo - 1);

  for (let desplazamiento = 0; desplazamiento < largo; desplazamiento += 1) {
    const candidatos =
      desplazamiento === 0 ? [base] : [base + desplazamiento, base - desplazamiento];

    for (const indice of candidatos) {
      if (indice < 0 || indice >= largo) {
        continue;
      }

      let x;
      let y;

      if (borde === 'izquierda') {
        x = 0;
        y = indice;
      } else if (borde === 'derecha') {
        x = mapa.ancho - 1;
        y = indice;
      } else if (borde === 'arriba') {
        x = indice;
        y = 0;
      } else {
        x = indice;
        y = mapa.alto - 1;
      }

      if (!casillaBloqueada(mapa, ocupadas, bloqueadas, x, y)) {
        return { x, y };
      }
    }
  }

  return null;
}

/**
 * Intenta dar un paso desde `(x, y)` en una dirección. Si sale del mapa,
 * reaparece por el borde contrario en la misma fila/columna o, si está
 * bloqueada, en la casilla libre más cercana de ese borde.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {Set<string>} ocupadas
 * @param {Set<string>} bloqueadas
 * @param {number} x
 * @param {number} y
 * @param {'n'|'e'|'s'|'o'} direccion
 * @returns {{x:number, y:number}|null}
 */
function intentarPaso(mapa, ocupadas, bloqueadas, x, y, direccion) {
  const delta = DELTAS[direccion] ?? DELTAS[DIRECCION_CIGUENA_POR_DEFECTO];
  const destinoX = x + delta.x;
  const destinoY = y + delta.y;

  if (destinoX < 0) {
    if (!casillaBloqueada(mapa, ocupadas, bloqueadas, mapa.ancho - 1, destinoY)) {
      return { x: mapa.ancho - 1, y: destinoY };
    }

    return buscarHuecoEnBorde(mapa, ocupadas, bloqueadas, 'derecha', destinoY);
  }

  if (destinoX >= mapa.ancho) {
    if (!casillaBloqueada(mapa, ocupadas, bloqueadas, 0, destinoY)) {
      return { x: 0, y: destinoY };
    }

    return buscarHuecoEnBorde(mapa, ocupadas, bloqueadas, 'izquierda', destinoY);
  }

  if (destinoY < 0) {
    if (!casillaBloqueada(mapa, ocupadas, bloqueadas, destinoX, mapa.alto - 1)) {
      return { x: destinoX, y: mapa.alto - 1 };
    }

    return buscarHuecoEnBorde(mapa, ocupadas, bloqueadas, 'abajo', destinoX);
  }

  if (destinoY >= mapa.alto) {
    if (!casillaBloqueada(mapa, ocupadas, bloqueadas, destinoX, 0)) {
      return { x: destinoX, y: 0 };
    }

    return buscarHuecoEnBorde(mapa, ocupadas, bloqueadas, 'arriba', destinoX);
  }

  if (casillaBloqueada(mapa, ocupadas, bloqueadas, destinoX, destinoY)) {
    return null;
  }

  return { x: destinoX, y: destinoY };
}

/**
 * Comprueba si una casilla del mapa es de agua profunda.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
function esAguaProfunda(mapa, x, y) {
  return (
    x >= 0 &&
    y >= 0 &&
    x < mapa.ancho &&
    y < mapa.alto &&
    mapa.terrenos[y * mapa.ancho + x] === TERRENO_AGUA_PROFUNDA_CIGUENA
  );
}

/**
 * Coste en puntos de movimiento de un paso ya validado: 0 solo si origen y
 * destino son agua profunda (sobrevolar el lago); 1 en cualquier otro caso
 * (entrar, salir o pisar cualquier otro terreno).
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @param {{x:number, y:number}} destino
 * @returns {0|1}
 */
function costePaso(mapa, x, y, destino) {
  return esAguaProfunda(mapa, x, y) && esAguaProfunda(mapa, destino.x, destino.y) ? 0 : 1;
}

/**
 * Simula el recorrido de una cigüeña durante un turno.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {{x:number, y:number, direccion:string}} ciguena
 * @param {Set<string>} ocupadas
 * @param {Set<string>} bloqueadas
 * @param {()=>number} aleatorio
 * @returns {Array<{x:number, y:number}>}
 */
function simularCamino(mapa, ciguena, ocupadas, bloqueadas, aleatorio) {
  const direccion = esDireccionCiguenaValida(ciguena.direccion)
    ? ciguena.direccion
    : DIRECCION_CIGUENA_POR_DEFECTO;
  const camino = [];
  let x = ciguena.x;
  let y = ciguena.y;
  let puntos = MOVIMIENTOS_CIGUENA;

  // Tope de seguridad para mapas degenerados (toda una línea de agua): evita
  // que el sobrevuelo gratuito dé vueltas sin fin.
  const topeSobrevuelo = Math.max(1, mapa.ancho, mapa.alto);
  let sobrevuelos = 0;

  // Sobre el agua profunda se puede seguir avanzando gratis aunque no queden
  // puntos: así se alcanza la orilla lejana antes de pasar el turno.
  while (puntos > 0 || esAguaProfunda(mapa, x, y)) {
    let destino = intentarPaso(mapa, ocupadas, bloqueadas, x, y, direccion);

    if (destino) {
      if (costePaso(mapa, x, y, destino) > puntos) {
        break;
      }
    } else {
      const izquierda = GIRO_IZQUIERDA[direccion];
      const derecha = GIRO_DERECHA[direccion];
      const orden = aleatorio() < 0.5 ? [izquierda, derecha] : [derecha, izquierda];

      for (const lateral of orden) {
        const candidato = intentarPaso(mapa, ocupadas, bloqueadas, x, y, lateral);

        if (candidato && costePaso(mapa, x, y, candidato) <= puntos) {
          destino = candidato;
          break;
        }
      }
    }

    if (!destino) {
      break;
    }

    const coste = costePaso(mapa, x, y, destino);

    if (coste === 0) {
      if (sobrevuelos >= topeSobrevuelo) {
        break;
      }

      sobrevuelos += 1;
    } else {
      sobrevuelos = 0;
      puntos -= coste;
    }

    x = destino.x;
    y = destino.y;
    camino.push({ x, y });
  }

  return camino;
}

/**
 * Calcula los caminos del próximo turno de todas las cigüeñas y los guarda en
 * `ciguena.camino`, sin moverlas todavía. Cada cigüeña planifica con las
 * anteriores ya en su destino y las posteriores en su casilla actual.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {()=>number} [aleatorio]
 * @returns {import('../modelo/partida.js').Partida}
 */
export function planificarCaminosCiguenas(partida, aleatorio = Math.random) {
  if (!partida || !Array.isArray(partida.ciguenas) || partida.ciguenas.length === 0) {
    return partida;
  }

  const mapa = partida.mapa;

  if (
    !mapa ||
    !Number.isInteger(mapa.ancho) ||
    !Number.isInteger(mapa.alto) ||
    !Array.isArray(mapa.terrenos)
  ) {
    return {
      ...partida,
      ciguenas: partida.ciguenas.map((ciguena) => ({ ...ciguena, camino: [] })),
    };
  }

  const bloqueadas = new Set(
    (Array.isArray(partida.vegetaciones) ? partida.vegetaciones : []).map((vegetacion) =>
      clave(vegetacion.x, vegetacion.y),
    ),
  );
  const planes = [];

  for (let i = 0; i < partida.ciguenas.length; i += 1) {
    const ciguena = partida.ciguenas[i];
    const ocupadas = new Set();

    for (let j = 0; j < partida.ciguenas.length; j += 1) {
      if (j === i) {
        continue;
      }

      const posicion =
        j < i ? planes[j].destino : { x: partida.ciguenas[j].x, y: partida.ciguenas[j].y };
      ocupadas.add(clave(posicion.x, posicion.y));
    }

    const camino = simularCamino(mapa, ciguena, ocupadas, bloqueadas, aleatorio);
    const ultimo = camino.length > 0 ? camino[camino.length - 1] : null;

    planes.push({
      camino,
      destino: ultimo ?? { x: ciguena.x, y: ciguena.y },
    });
  }

  return {
    ...partida,
    ciguenas: partida.ciguenas.map((ciguena, indice) => ({
      ...ciguena,
      camino: planes[indice].camino.map((paso) => ({ ...paso })),
    })),
  };
}

/**
 * Ejecuta los caminos ya planificados: lleva cada cigüeña a la última casilla
 * de su `camino` y deja el camino vacío hasta que se vuelva a planificar.
 * No consume azar, de modo que el resultado coincide exactamente con la
 * previsualización.
 * @param {import('../modelo/partida.js').Partida} partida
 * @returns {import('../modelo/partida.js').Partida}
 */
export function moverCiguenas(partida) {
  if (!partida || !Array.isArray(partida.ciguenas) || partida.ciguenas.length === 0) {
    return partida;
  }

  return {
    ...partida,
    ciguenas: partida.ciguenas.map((ciguena) => {
      const camino = Array.isArray(ciguena.camino) ? ciguena.camino : [];
      const destino = camino.length > 0 ? camino[camino.length - 1] : { x: ciguena.x, y: ciguena.y };

      return {
        ...ciguena,
        x: destino.x,
        y: destino.y,
        camino: [],
      };
    }),
  };
}
