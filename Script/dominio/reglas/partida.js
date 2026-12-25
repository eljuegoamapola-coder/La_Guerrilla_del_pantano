/**
 * Reglas del modo juego: estaciones, oleadas, aparición de cigüeñas, ranas de
 * los jugadores y vegetación inicial.
 *
 * - El juego avanza por estaciones y cada estación tiene tres oleadas.
 * - Al empezar cada estación aparecen cigüeñas según el número de jugadores.
 * - A partir de la estación 5 no aparecen más cigüeñas, pero el juego continúa.
 * - Al crear la partida se baraja un mazo de 16 cartas de cigüeña (una por
 *   cada cigüeña posible según la tabla de apariciones). Cada cigüeña que
 *   aparece roba la carta superior del mazo, sin reemplazo, y ese robo le da
 *   su tipo. El mazo se agota con el máximo de 16 cigüeñas.
 * - Cada cigüeña elige al azar un sector (cuadrante) con casillas de spawn
 *   libres y, dentro de ese sector, una casilla de spawn libre al azar.
 * - Al aparecer, la cigüeña mira hacia dentro del mapa: en contra del borde
 *   más cercano de su casilla (si empata, primero el eje horizontal).
 * - Nunca puede haber dos cigüeñas en la misma casilla, aunque hayan aparecido
 *   en estaciones distintas.
 * - Al iniciar la partida aparece una rana por jugador, en un nenúfar de un
 *   cuadrante al azar, en orden de jugador aleatorio y sin repetir nenúfar.
 * - Al iniciar la partida se colocan vegetaciones: 3 en cada sector impar y
 *   4 en cada sector par, al azar sobre casillas de tierra sin marcador de
 *   spawn. La vegetación es solo visual en esta fase (pero las fichas son
 *   obstáculo para el movimiento de las cigüeñas).
 * - Al finalizar la oleada, antes de avanzar, todas las cigüeñas ejecutan su
 *   movimiento común (ver `movimientoCiguena.js`) y se recalculan los caminos
 *   de la previsualización. Solo se puede finalizar cuando todas las ranas han
 *   movido en la oleada (ver `movimientoRana.js`); al hacerlo, el turno de las
 *   ranas vuelve al primer jugador con rana para la oleada siguiente.
 */

import { crearIndiceCuadrantes } from './cuadrantes.js';
import { moverCiguenas, planificarCaminosCiguenas } from './movimientoCiguena.js';
import { comprobarOleadaFinalizable } from './movimientoRana.js';
import {
  DIRECCION_CIGUENA_POR_DEFECTO,
  MAZO_CIGUENA,
} from '../constantes/tiposCiguena.js';
import {
  crearCiguena,
  crearEstadoPartida,
  crearRana,
  crearVegetacion,
  normalizarNombresJugadores,
  primerJugadorConRana,
} from '../modelo/partida.js';

export const JUGADORES_MINIMO = 2;
export const JUGADORES_MAXIMO = 8;
export const OLEADAS_POR_ESTACION = 3;
export const ESTACIONES_CON_APARICION = 4;
export const MAXIMO_CIGUENAS = 16;

/** Vegetaciones que recibe cada sector impar al iniciar la partida. */
export const VEGETACIONES_SECTOR_IMPAR = 3;

/** Vegetaciones que recibe cada sector par al iniciar la partida. */
export const VEGETACIONES_SECTOR_PAR = 4;

/** Terreno sobre el que puede aparecer la vegetación. */
const TERRENO_VEGETACION = 'tierra';

/** Terreno sobre el que aparece cada rana. */
const TERRENO_RANA = 'nenufar';

/**
 * Apariciones por estación (estaciones 1 a 4).
 * Los grupos de 2–5 jugadores comparten la tabla «menos de 5».
 */
export const TABLA_APARICIONES = Object.freeze({
  hasta5: Object.freeze([4, 5, 3, 4]),
  6: Object.freeze([5, 4, 4, 3]),
  7: Object.freeze([6, 3, 3, 4]),
  8: Object.freeze([7, 3, 4, 2]),
});

/**
 * Comprueba que el número de jugadores es válido.
 * @param {unknown} valor
 * @returns {boolean}
 */
export function esNumeroJugadoresValido(valor) {
  const numero = Number(valor);
  return (
    Number.isInteger(numero) &&
    numero >= JUGADORES_MINIMO &&
    numero <= JUGADORES_MAXIMO
  );
}

/**
 * Tabla de apariciones por estación para un número de jugadores.
 * @param {number} jugadores
 * @returns {readonly number[]}
 */
export function tablaApariciones(jugadores) {
  if (!esNumeroJugadoresValido(jugadores)) {
    throw new Error(
      `El número de jugadores debe ser un entero entre ${JUGADORES_MINIMO} y ${JUGADORES_MAXIMO}.`,
    );
  }

  const numero = Number(jugadores);

  if (numero <= 5) {
    return TABLA_APARICIONES.hasta5;
  }

  return TABLA_APARICIONES[numero];
}

/**
 * Cigüeñas que aparecen al inicio de una estación.
 * Devuelve 0 a partir de la estación 5.
 * @param {number} jugadores
 * @param {number} estacion
 * @returns {number}
 */
export function aparicionesEnEstacion(jugadores, estacion) {
  if (!Number.isInteger(estacion) || estacion < 1 || estacion > ESTACIONES_CON_APARICION) {
    return 0;
  }

  return tablaApariciones(jugadores)[estacion - 1] ?? 0;
}

/**
 * Elige un índice aleatorio en [0, longitud).
 * @param {()=>number} aleatorio
 * @param {number} longitud
 * @returns {number}
 */
function indiceAleatorio(aleatorio, longitud) {
  const valor = Number(aleatorio());
  const normalizado = Number.isFinite(valor) ? Math.min(Math.max(valor, 0), 0.999999999) : 0;
  return Math.floor(normalizado * longitud);
}

/**
 * Devuelve los sectores (cuadrantes) que tienen casillas de spawn, cada uno
 * con sus casillas. Los sectores sin spawn no se incluyen.
 * El número de sector es la posición del cuadrante en la lista + 1.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {Array<{sector:number, posicion:number, nombre:string, casillas:Array<{x:number, y:number, numeroCasilla:number|null}>}>}
 */
export function sectoresConSpawn(mapa) {
  const indiceCuadrantes = crearIndiceCuadrantes(mapa);
  const sectores = mapa.cuadrantes.map((cuadrante, posicion) => ({
    sector: posicion + 1,
    posicion,
    nombre: cuadrante.nombre,
    casillas: [],
  }));

  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      const indice = y * mapa.ancho + x;

      if (mapa.casillasSpawn?.[indice] !== true) {
        continue;
      }

      const posicion = indiceCuadrantes[indice];

      if (posicion < 0 || !sectores[posicion]) {
        continue;
      }

      sectores[posicion].casillas.push({
        x,
        y,
        numeroCasilla: mapa.numerosCasillaSpawn?.[indice] ?? null,
      });
    }
  }

  return sectores.filter((sector) => sector.casillas.length > 0);
}

/**
 * Devuelve los sectores (cuadrantes) que tienen nenúfares, cada uno con sus
 * casillas. Los sectores sin nenúfares no se incluyen. El número de sector es
 * la posición del cuadrante en la lista + 1. Los nenúfares fuera de cualquier
 * cuadrante se ignoran.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {Array<{sector:number, posicion:number, nombre:string, casillas:Array<{x:number, y:number}>}>}
 */
export function sectoresConNenufar(mapa) {
  const indiceCuadrantes = crearIndiceCuadrantes(mapa);
  const sectores = mapa.cuadrantes.map((cuadrante, posicion) => ({
    sector: posicion + 1,
    posicion,
    nombre: cuadrante.nombre,
    casillas: [],
  }));

  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      const indice = y * mapa.ancho + x;

      if (mapa.terrenos[indice] !== TERRENO_RANA) {
        continue;
      }

      const posicion = indiceCuadrantes[indice];

      if (posicion < 0 || !sectores[posicion]) {
        continue;
      }

      sectores[posicion].casillas.push({ x, y });
    }
  }

  return sectores.filter((sector) => sector.casillas.length > 0);
}

/**
 * Casillas de spawn que todavía no ocupa ninguna cigüeña, agrupadas por sector.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {import('../modelo/partida.js').Ciguena[]} ciguenas
 * @returns {Array<{sector:number, posicion:number, nombre:string, casillas:Array<{x:number, y:number, numeroCasilla:number|null}>}>}
 */
function sectoresConCasillaLibre(mapa, ciguenas) {
  const ocupadas = new Set(ciguenas.map((ciguena) => `${ciguena.x},${ciguena.y}`));

  return sectoresConSpawn(mapa)
    .map((sector) => ({
      ...sector,
      casillas: sector.casillas.filter((casilla) => !ocupadas.has(`${casilla.x},${casilla.y}`)),
    }))
    .filter((sector) => sector.casillas.length > 0);
}

/**
 * Vegetaciones que recibe un sector al iniciar la partida:
 * 3 en los impares y 4 en los pares.
 * @param {number} sector
 * @returns {number}
 */
export function vegetacionesPorSector(sector) {
  return sector % 2 === 1 ? VEGETACIONES_SECTOR_IMPAR : VEGETACIONES_SECTOR_PAR;
}

/**
 * Agrupa por cuadrante las casillas de tierra sin marcador de spawn: son
 * las únicas casillas que puede ocupar la vegetación. Cada casilla pertenece
 * al último cuadrante que la cubre (mismo criterio que las cigüeñas).
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {Array<Array<{x:number, y:number}>>}
 */
function casillasTierraPorSector(mapa) {
  const indicesCuadrantes = crearIndiceCuadrantes(mapa);
  const casillas = mapa.cuadrantes.map(() => []);

  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      const indice = y * mapa.ancho + x;
      const posicion = indicesCuadrantes[indice];

      if (
        posicion < 0 ||
        mapa.terrenos[indice] !== TERRENO_VEGETACION ||
        mapa.casillasSpawn?.[indice] === true
      ) {
        continue;
      }

      casillas[posicion].push({ x, y });
    }
  }

  return casillas;
}

/**
 * Devuelve todos los sectores (cuadrantes) con sus casillas de tierra sin
 * marcador de spawn. Sirve para avisar en la preparación si algún sector
 * no tiene sitio para toda su vegetación.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {Array<{sector:number, nombre:string, casillas:number, objetivo:number}>}
 */
export function sectoresConTierra(mapa) {
  const casillas = casillasTierraPorSector(mapa);

  return mapa.cuadrantes.map((cuadrante, posicion) => ({
    sector: posicion + 1,
    nombre: cuadrante.nombre,
    casillas: casillas[posicion].length,
    objetivo: vegetacionesPorSector(posicion + 1),
  }));
}

/**
 * Coloca la vegetación inicial de la partida: 3 fichas en cada sector impar
 * y 4 en cada sector par, al azar sobre casillas de tierra sin spawn dentro
 * del propio sector. Si un sector no tiene casillas suficientes, se colocan
 * las que caben y se devuelve un aviso por sector.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {()=>number} aleatorio
 * @returns {{partida:import('../modelo/partida.js').Partida, avisos:string[]}}
 */
export function aparecerVegetaciones(partida, aleatorio) {
  const porSector = casillasTierraPorSector(partida.mapa);
  const ocupadas = new Set(
    partida.vegetaciones.map((vegetacion) => `${vegetacion.x},${vegetacion.y}`),
  );
  const existentes = new Map();

  for (const vegetacion of partida.vegetaciones) {
    existentes.set(vegetacion.sector, (existentes.get(vegetacion.sector) ?? 0) + 1);
  }

  const vegetaciones = [...partida.vegetaciones];
  /** @type {string[]} */
  const avisos = [];

  porSector.forEach((casillasSector, posicion) => {
    const sector = posicion + 1;
    const objetivo = vegetacionesPorSector(sector);
    const faltan = Math.max(0, objetivo - (existentes.get(sector) ?? 0));
    const libres = casillasSector.filter((casilla) => !ocupadas.has(`${casilla.x},${casilla.y}`));
    const colocadas = Math.min(faltan, libres.length);

    for (let colocada = 0; colocada < colocadas; colocada += 1) {
      const casilla = libres.splice(indiceAleatorio(aleatorio, libres.length), 1)[0];

      vegetaciones.push(crearVegetacion({ x: casilla.x, y: casilla.y, sector }));
      ocupadas.add(`${casilla.x},${casilla.y}`);
    }

    if ((existentes.get(sector) ?? 0) + colocadas < objetivo) {
      const colocadasTotales = (existentes.get(sector) ?? 0) + colocadas;

      avisos.push(
        colocadasTotales === 0
          ? `El sector ${sector} no tiene casillas de tierra libres: no aparecerá vegetación.`
          : `Solo se colocan ${colocadasTotales} de ${objetivo} vegetaciones en el sector ${sector}: no hay más casillas de tierra libres.`,
      );
    }
  });

  return { partida: { ...partida, vegetaciones }, avisos };
}

/**
 * Baraja una lista con el generador aleatorio inyectado (Fisher–Yates).
 * Devuelve una lista nueva sin modificar la recibida.
 * @template T
 * @param {T[]} lista
 * @param {()=>number} aleatorio
 * @returns {T[]}
 */
function barajar(lista, aleatorio) {
  const copia = [...lista];

  for (let indice = copia.length - 1; indice > 0; indice -= 1) {
    const otro = indiceAleatorio(aleatorio, indice + 1);
    [copia[indice], copia[otro]] = [copia[otro], copia[indice]];
  }

  return copia;
}

/**
 * Crea y baraja el mazo inicial de cartas de cigüeña a partir de la
 * composición de `MAZO_CIGUENA`. Cada carta es el identificador del tipo de
 * cigüeña. La primera carta de la lista devuelta es la superior del mazo.
 * @param {()=>number} [aleatorio]
 * @returns {string[]}
 */
export function crearMazoCiguena(aleatorio = Math.random) {
  const cartas = [];

  for (const entrada of MAZO_CIGUENA) {
    for (let copia = 0; copia < entrada.cantidad; copia += 1) {
      cartas.push(entrada.tipo);
    }
  }

  return barajar(cartas, aleatorio);
}

/**
 * Coloca una rana por cada jugador que todavía no tiene, al iniciar la
 * partida: el orden de los jugadores se baraja al azar, cada rana elige un
 * cuadrante al azar con al menos un nenúfar libre y, dentro de él, un nenúfar
 * libre al azar. Nunca hay dos ranas en el mismo nenúfar. Si no caben todas,
 * se colocan las que caben y se devuelve un aviso. Es idempotente respecto a
 * los jugadores que ya tienen rana.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {()=>number} [aleatorio]
 * @returns {{partida:import('../modelo/partida.js').Partida, avisos:string[]}}
 */
export function aparecerRanas(partida, aleatorio = Math.random) {
  const ranas = [...partida.ranas];
  const ocupadas = new Set(ranas.map((rana) => `${rana.x},${rana.y}`));
  const conRana = new Set(ranas.map((rana) => rana.jugador));
  const pendientes = [];

  for (let jugador = 1; jugador <= partida.jugadores; jugador += 1) {
    if (!conRana.has(jugador)) {
      pendientes.push(jugador);
    }
  }

  if (pendientes.length === 0) {
    return { partida, avisos: [] };
  }

  const orden = barajar(pendientes, aleatorio);
  let colocadas = 0;

  for (const jugador of orden) {
    const sectores = sectoresConNenufar(partida.mapa)
      .map((sector) => ({
        ...sector,
        casillas: sector.casillas.filter((casilla) => !ocupadas.has(`${casilla.x},${casilla.y}`)),
      }))
      .filter((sector) => sector.casillas.length > 0);

    if (sectores.length === 0) {
      break;
    }

    const sectorElegido = sectores[indiceAleatorio(aleatorio, sectores.length)];
    const casillaElegida =
      sectorElegido.casillas[indiceAleatorio(aleatorio, sectorElegido.casillas.length)];

    ranas.push(
      crearRana({
        jugador,
        x: casillaElegida.x,
        y: casillaElegida.y,
        sector: sectorElegido.sector,
      }),
    );
    ocupadas.add(`${casillaElegida.x},${casillaElegida.y}`);
    colocadas += 1;
  }

  const objetivo = pendientes.length;
  const avisos = [];

  if (colocadas < objetivo) {
    avisos.push(
      colocadas === 0
        ? 'No hay nenúfares libres: no aparece ninguna rana.'
        : `Solo aparecen ${colocadas} de ${objetivo} ranas: no hay más nenúfares libres.`,
    );
  }

  return { partida: { ...partida, ranas }, avisos };
}

/**
 * Calcula la dirección que mira una cigüeña al aparecer en una casilla:
 * mira hacia dentro del mapa, en contra del borde más cercano.
 * - Cerca del borde izquierdo mira al este; del derecho, al oeste; del
 *   superior, al sur; del inferior, al norte.
 * - En los empates gana el eje horizontal (izquierda antes que derecha) y
 *   después el vertical (arriba antes que abajo).
 * - En el centro exacto del mapa (las cuatro distancias iguales) mira al norte.
 * No consume números aleatorios.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {'n'|'e'|'s'|'o'}
 */
export function calcularDireccionCiguena(mapa, x, y) {
  const ancho = Number(mapa?.ancho);
  const alto = Number(mapa?.alto);

  if (!Number.isInteger(ancho) || !Number.isInteger(alto) || ancho <= 0 || alto <= 0) {
    return DIRECCION_CIGUENA_POR_DEFECTO;
  }

  const columna = Math.min(Math.max(Math.trunc(Number(x) || 0), 0), ancho - 1);
  const fila = Math.min(Math.max(Math.trunc(Number(y) || 0), 0), alto - 1);
  const izquierda = columna;
  const derecha = ancho - 1 - columna;
  const arriba = fila;
  const abajo = alto - 1 - fila;

  if (izquierda === derecha && izquierda === arriba && arriba === abajo) {
    return DIRECCION_CIGUENA_POR_DEFECTO;
  }

  const minima = Math.min(izquierda, derecha, arriba, abajo);

  // Orden de desempate: izquierda, derecha, arriba, abajo (eje horizontal primero).
  if (izquierda === minima) {
    return 'e';
  }

  if (derecha === minima) {
    return 'o';
  }

  if (arriba === minima) {
    return 's';
  }

  return 'n';
}

/**
 * Coloca una cigüeña nueva según las reglas de aparición y le asigna el tipo
 * de la carta superior del mazo, que se descuenta de las cartas restantes.
 * La dirección se calcula a partir de la casilla, sin consumir azar.
 * Si la colocación falla, no se roba ninguna carta.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {()=>number} [aleatorio]
 * @returns {{ok:true, partida:import('../modelo/partida.js').Partida, ciguena:import('../modelo/partida.js').Ciguena}|{ok:false, error:string, partida:import('../modelo/partida.js').Partida}}
 */
export function aparecerCiguena(partida, aleatorio = Math.random) {
  if (partida.ciguenas.length >= MAXIMO_CIGUENAS) {
    return {
      ok: false,
      error: `Se ha alcanzado el máximo de ${MAXIMO_CIGUENAS} cigüeñas.`,
      partida,
    };
  }

  const mazo = Array.isArray(partida.mazoCiguena) ? partida.mazoCiguena : [];

  if (mazo.length === 0) {
    return {
      ok: false,
      error: 'El mazo de cigüeñas está agotado.',
      partida,
    };
  }

  const sectores = sectoresConCasillaLibre(partida.mapa, partida.ciguenas);

  if (sectores.length === 0) {
    return {
      ok: false,
      error: 'No quedan casillas de spawn libres.',
      partida,
    };
  }

  const sectorElegido = sectores[indiceAleatorio(aleatorio, sectores.length)];
  const casillaElegida =
    sectorElegido.casillas[indiceAleatorio(aleatorio, sectorElegido.casillas.length)];
  const [tipo, ...mazoRestante] = mazo;

  const ciguena = crearCiguena({
    x: casillaElegida.x,
    y: casillaElegida.y,
    sector: sectorElegido.sector,
    numeroCasilla: casillaElegida.numeroCasilla,
    estacion: partida.estacion,
    tipo,
    direccion: calcularDireccionCiguena(partida.mapa, casillaElegida.x, casillaElegida.y),
  });

  return {
    ok: true,
    partida: {
      ...partida,
      ciguenas: [...partida.ciguenas, ciguena],
      mazoCiguena: mazoRestante,
    },
    ciguena,
  };
}

/**
 * Aplica las apariciones programadas para la estación actual de la partida.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {()=>number} aleatorio
 * @returns {{partida:import('../modelo/partida.js').Partida, aviso:string|null}}
 */
function aparecerEnEstacionActual(partida, aleatorio) {
  const programadas = aparicionesEnEstacion(partida.jugadores, partida.estacion);
  let actual = partida;
  let aviso = null;

  for (let colocadas = 0; colocadas < programadas; colocadas += 1) {
    const resultado = aparecerCiguena(actual, aleatorio);

    if (!resultado.ok) {
      aviso =
        colocadas === 0
          ? `No quedan casillas de spawn libres para las cigüeñas de la estación ${actual.estacion}.`
          : `Solo han aparecido ${colocadas} de ${programadas} cigüeñas en la estación ${actual.estacion}: no quedan casillas de spawn libres.`;
      break;
    }

    actual = resultado.partida;
  }

  return { partida: actual, aviso };
}

/**
 * Valida y normaliza los nombres de los jugadores de una partida.
 * Exige un nombre no vacío por cada jugador; lanza un error descriptivo si
 * falta alguno. Los nombres repetidos están permitidos.
 * @param {unknown} nombres
 * @param {number} jugadores
 * @returns {string[]}
 */
export function validarNombresJugadores(nombres, jugadores) {
  if (!esNumeroJugadoresValido(jugadores)) {
    throw new Error(
      `El número de jugadores debe ser un entero entre ${JUGADORES_MINIMO} y ${JUGADORES_MAXIMO}.`,
    );
  }

  if (!Array.isArray(nombres)) {
    throw new Error('Faltan los nombres de los jugadores.');
  }

  const numero = Number(jugadores);

  for (let indice = 0; indice < numero; indice += 1) {
    const bruto = nombres[indice];
    const texto = typeof bruto === 'string' ? bruto.trim() : '';

    if (!texto) {
      throw new Error(`Falta el nombre del jugador ${indice + 1}.`);
    }
  }

  return normalizarNombresJugadores(nombres, numero);
}

/**
 * Crea una partida nueva: baraja el mazo de cigüeñas, coloca una rana por
 * jugador sobre nenúfares, la vegetación inicial (3 fichas por sector impar y
 * 4 por sector par sobre casillas de tierra sin spawn) y sortea las cigüeñas
 * de la estación 1 robando sus cartas del mazo.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} jugadores
 * @param {string[]} nombres Nombres de los jugadores, uno por jugador y no vacío.
 * @param {()=>number} [aleatorio]
 * @returns {{partida:import('../modelo/partida.js').Partida, aviso:string|null, avisosVegetacion:string[], avisosRanas:string[]}}
 */
export function crearPartida(mapa, jugadores, nombres, aleatorio = Math.random) {
  if (!mapa || typeof mapa !== 'object') {
    throw new Error('No hay ningún mapa seleccionado.');
  }

  if (!esNumeroJugadoresValido(jugadores)) {
    throw new Error(
      `El número de jugadores debe ser un entero entre ${JUGADORES_MINIMO} y ${JUGADORES_MAXIMO}.`,
    );
  }

  const nombresJugadores = validarNombresJugadores(nombres, jugadores);
  const base = crearEstadoPartida({
    mapa,
    jugadores: Number(jugadores),
    nombresJugadores,
    mazoCiguena: crearMazoCiguena(aleatorio),
  });
  const { partida: conRanas, avisos: avisosRanas } = aparecerRanas(base, aleatorio);
  const conTurno = {
    ...conRanas,
    turnoJugador: primerJugadorConRana(conRanas.ranas, conRanas.jugadores),
  };
  const { partida: conVegetacion, avisos: avisosVegetacion } = aparecerVegetaciones(
    conTurno,
    aleatorio,
  );

  const { partida, aviso } = aparecerEnEstacionActual(conVegetacion, aleatorio);
  return {
    partida: planificarCaminosCiguenas(partida, aleatorio),
    aviso,
    avisosVegetacion,
    avisosRanas,
  };
}

/**
 * Finaliza la oleada actual. Solo se permite cuando todos los jugadores con
 * rana ya han movido su rana en la oleada (turnoJugador es null).
 * - Primero todas las cigüeñas ejecutan su movimiento planificado.
 * - Si quedan oleadas en la estación, avanza a la siguiente.
 * - Si era la última oleada, empieza la estación siguiente y aparecen sus
 *   cigüeñas (ninguna a partir de la estación 5).
 * - El turno de las ranas vuelve al primer jugador con rana.
 * - Al final se recalculan los caminos para la siguiente previsualización.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {()=>number} [aleatorio]
 * @returns {{ok:true, partida:import('../modelo/partida.js').Partida, aviso:string|null}|{ok:false, error:string, partida:import('../modelo/partida.js').Partida}}
 */
export function finalizarOleada(partida, aleatorio = Math.random) {
  const turno = comprobarOleadaFinalizable(partida);

  if (!turno.ok) {
    return { ok: false, error: turno.error, partida };
  }

  const movida = moverCiguenas(partida);
  const reiniciarTurno = (nueva) => ({
    ...nueva,
    turnoJugador: primerJugadorConRana(nueva.ranas, nueva.jugadores),
  });

  if (partida.oleada < OLEADAS_POR_ESTACION) {
    return {
      ok: true,
      partida: planificarCaminosCiguenas(
        reiniciarTurno({ ...movida, oleada: partida.oleada + 1 }),
        aleatorio,
      ),
      aviso: null,
    };
  }

  const base = reiniciarTurno({
    ...movida,
    estacion: partida.estacion + 1,
    oleada: 1,
  });
  const { partida: trasApariciones, aviso } = aparecerEnEstacionActual(base, aleatorio);

  return {
    ok: true,
    partida: planificarCaminosCiguenas(trasApariciones, aleatorio),
    aviso,
  };
}
