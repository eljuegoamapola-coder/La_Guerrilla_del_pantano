/**
 * Modelo inmutable del estado de una partida en curso.
 *
 * La partida guarda el mapa elegido (que nunca se modifica), el número de
 * jugadores, la estación y oleada actuales, las cigüeñas colocadas en el
 * tablero, las cartas que quedan en el mazo de cigüeñas, las ranas de los
 * jugadores y las vegetaciones colocadas al iniciar la partida.
 */

import { crearId } from '../../utilidades/ids.js';
import {
  DIRECCION_CIGUENA_POR_DEFECTO,
  esDireccionCiguenaValida,
  esTipoCiguenaValido,
  TIPO_CIGUENA_POR_DEFECTO,
} from '../constantes/tiposCiguena.js';

/** Longitud máxima de cada nombre de jugador. */
export const LONGITUD_MAXIMA_NOMBRE_JUGADOR = 24;

/**
 * @typedef {Object} Ciguena
 * @property {string} id
 * @property {number} x
 * @property {number} y
 * @property {number} sector Número de cuadrante (posición en la lista, 1-based).
 * @property {number|null} numeroCasilla Número de casilla de spawn dentro del sector.
 * @property {number} estacion Estación en la que apareció.
 * @property {string} tipo Identificador del tipo de cigüeña (ver `tiposCiguena.js`).
 * @property {string} direccion Dirección a la que mira (`'n' | 'e' | 's' | 'o'`).
 * @property {Array<{x:number, y:number}>} camino Casillas del próximo movimiento (sin el origen; la última es el destino).
 */

/**
 * @typedef {Object} Vegetacion
 * @property {string} id
 * @property {number} x
 * @property {number} y
 * @property {number} sector Número de cuadrante (posición en la lista, 1-based).
 */

/**
 * @typedef {Object} Rana
 * @property {string} id
 * @property {number} jugador Número de jugador (1-based, posición en nombresJugadores).
 * @property {number} x
 * @property {number} y
 * @property {number|null} sector Número de cuadrante (posición en la lista, 1-based) de su casilla actual, o null si está fuera de todo cuadrante.
 */

/**
 * @typedef {Object} Partida
 * @property {import('./mapa.js').DocumentoMapa} mapa
 * @property {number} jugadores
 * @property {string[]} nombresJugadores Nombre visible de cada jugador, en orden.
 * @property {number} estacion
 * @property {number} oleada
 * @property {Ciguena[]} ciguenas
 * @property {string[]} mazoCiguena Cartas de cigüeña que quedan por robar (la primera es la superior).
 * @property {Rana[]} ranas
 * @property {Vegetacion[]} vegetaciones
 * @property {number|null} turnoJugador Jugador al que le toca mover su rana en la oleada actual, o null si ya han movido todos.
 */

/**
 * Normaliza un camino de casillas descartando posiciones no enteras o negativas.
 * @param {unknown} camino
 * @returns {Array<{x:number, y:number}>}
 */
function normalizarCamino(camino) {
  if (!Array.isArray(camino)) {
    return [];
  }

  const normalizado = [];

  for (const paso of camino) {
    const x = Number(paso?.x);
    const y = Number(paso?.y);

    if (Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0) {
      normalizado.push({ x, y });
    }
  }

  return normalizado;
}

/**
 * Crea una cigüeña normalizada. Un tipo o una dirección desconocidos o
 * ausentes se sustituyen por los valores por defecto.
 * @param {{id?:string, x:number, y:number, sector:number, numeroCasilla?:number|null, estacion?:number, tipo?:string, direccion?:string, camino?:Array<{x:number, y:number}>}} datos
 * @returns {Ciguena}
 */
export function crearCiguena(datos) {
  return {
    id: typeof datos.id === 'string' && datos.id ? datos.id : crearId('ciguena'),
    x: Number(datos.x),
    y: Number(datos.y),
    sector: Number(datos.sector),
    numeroCasilla: Number.isInteger(datos.numeroCasilla) ? datos.numeroCasilla : null,
    estacion: Number.isInteger(datos.estacion) ? datos.estacion : 1,
    tipo: esTipoCiguenaValido(datos.tipo) ? datos.tipo : TIPO_CIGUENA_POR_DEFECTO,
    direccion: esDireccionCiguenaValida(datos.direccion)
      ? datos.direccion
      : DIRECCION_CIGUENA_POR_DEFECTO,
    camino: normalizarCamino(datos.camino),
  };
}

/**
 * Crea una rana normalizada. El sector solo admite enteros positivos; en
 * cualquier otro caso (por ejemplo, una rana fuera de todo cuadrante) queda
 * en null.
 * @param {{id?:string, jugador:number, x:number, y:number, sector?:number|null}} datos
 * @returns {Rana}
 */
export function crearRana(datos) {
  const sector = Number(datos.sector);

  return {
    id: typeof datos.id === 'string' && datos.id ? datos.id : crearId('rana'),
    jugador: Number(datos.jugador),
    x: Number(datos.x),
    y: Number(datos.y),
    sector:
      datos.sector !== null && datos.sector !== undefined && Number.isInteger(sector) && sector > 0
        ? sector
        : null,
  };
}

/**
 * Primer jugador (de 1 a `jugadores`) que tiene rana, o null si ninguno tiene.
 * Marca el inicio del orden de turno de las ranas.
 * @param {Rana[]} ranas
 * @param {number} jugadores
 * @returns {number|null}
 */
export function primerJugadorConRana(ranas, jugadores) {
  const conRana = new Set((Array.isArray(ranas) ? ranas : []).map((rana) => rana.jugador));

  for (let jugador = 1; jugador <= jugadores; jugador += 1) {
    if (conRana.has(jugador)) {
      return jugador;
    }
  }

  return null;
}

/**
 * Siguiente jugador (con número mayor que `jugadorActual`) que tiene rana, o
 * null si ya no queda ninguno. Los jugadores sin rana se saltan.
 * @param {Rana[]} ranas
 * @param {number} jugadores
 * @param {number} jugadorActual
 * @returns {number|null}
 */
export function siguienteJugadorConRana(ranas, jugadores, jugadorActual) {
  const conRana = new Set((Array.isArray(ranas) ? ranas : []).map((rana) => rana.jugador));

  for (let jugador = Number(jugadorActual) + 1; jugador <= jugadores; jugador += 1) {
    if (conRana.has(jugador)) {
      return jugador;
    }
  }

  return null;
}

/**
 * Crea una vegetación normalizada.
 * @param {{id?:string, x:number, y:number, sector:number}} datos
 * @returns {Vegetacion}
 */
export function crearVegetacion(datos) {
  return {
    id: typeof datos.id === 'string' && datos.id ? datos.id : crearId('vegetacion'),
    x: Number(datos.x),
    y: Number(datos.y),
    sector: Number(datos.sector),
  };
}

/**
 * Normaliza una lista de nombres de jugadores: recorta espacios, limita la
 * longitud, toma exactamente `jugadores` entradas y rellena con «Jugador N»
 * las que falten o estén vacías. Es una normalización defensiva del modelo;
 * la validación estricta de la preparación vive en `crearPartida`.
 * @param {unknown} nombres
 * @param {number} jugadores
 * @returns {string[]}
 */
export function normalizarNombresJugadores(nombres, jugadores) {
  const total = Number.isInteger(jugadores) && jugadores > 0 ? jugadores : 0;
  const lista = Array.isArray(nombres) ? nombres : [];

  return Array.from({ length: total }, (_, indice) => {
    const bruto = lista[indice];
    const texto = typeof bruto === 'string' ? bruto.trim() : '';
    const recortado = texto.slice(0, LONGITUD_MAXIMA_NOMBRE_JUGADOR).trim();

    return recortado || `Jugador ${indice + 1}`;
  });
}

/**
 * Crea el estado base de una partida. Si no se indica `turnoJugador`, el turno
 * empieza en el primer jugador con rana (o queda en null si no hay ranas).
 * @param {{mapa:import('./mapa.js').DocumentoMapa, jugadores:number, nombresJugadores?:string[], estacion?:number, oleada?:number, ciguenas?:Ciguena[], mazoCiguena?:string[], ranas?:Rana[], vegetaciones?:Vegetacion[], turnoJugador?:number|null}} datos
 * @returns {Partida}
 */
export function crearEstadoPartida(datos) {
  const jugadores = Number(datos.jugadores);
  const ranas = Array.isArray(datos.ranas) ? [...datos.ranas] : [];

  return {
    mapa: datos.mapa,
    jugadores,
    nombresJugadores: normalizarNombresJugadores(datos.nombresJugadores, jugadores),
    estacion: Number.isInteger(datos.estacion) ? datos.estacion : 1,
    oleada: Number.isInteger(datos.oleada) ? datos.oleada : 1,
    ciguenas: Array.isArray(datos.ciguenas) ? [...datos.ciguenas] : [],
    mazoCiguena: Array.isArray(datos.mazoCiguena) ? [...datos.mazoCiguena] : [],
    ranas,
    vegetaciones: Array.isArray(datos.vegetaciones) ? [...datos.vegetaciones] : [],
    turnoJugador:
      datos.turnoJugador === undefined
        ? primerJugadorConRana(ranas, jugadores)
        : Number.isInteger(datos.turnoJugador)
          ? datos.turnoJugador
          : null,
  };
}
