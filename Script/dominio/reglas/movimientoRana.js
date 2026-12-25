/**
 * Reglas de movimiento de las ranas de los jugadores.
 *
 * - En esta fase cada rana puede moverse a cualquier casilla del mapa
 *   mientras no esté ocupada por otra rana ni por una cigüeña. La vegetación y
 *   cualquier terreno están permitidos: las interacciones con cigüeñas y
 *   vegetación quedan para fases posteriores.
 * - Las ranas mueven en orden de turno por número de jugador (1 → N),
 *   independientemente del orden aleatorio en que aparecieron. Los jugadores
 *   sin rana (por saturación de nenúfares) se saltan.
 * - Cada jugador mueve su rana una vez por oleada. Moverla a su propia casilla
 *   cuenta como pasar turno: no se desplaza y el turno avanza.
 * - Al moverse, el sector de la rana se recalcula según su casilla de destino
 *   (null si queda fuera de todo cuadrante).
 * - El movimiento devuelve una partida nueva: no muta la recibida ni el mapa.
 */

import { crearIndiceCuadrantes } from './cuadrantes.js';
import { siguienteJugadorConRana } from '../modelo/partida.js';

const CLAVE_TURNO_COMPLETO = 'Todos los jugadores con rana ya han movido en esta oleada.';

/**
 * Nombre visible de un jugador de la partida.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {number} jugador
 * @returns {string}
 */
function nombreJugador(partida, jugador) {
  const nombre = partida.nombresJugadores?.[jugador - 1];
  return typeof nombre === 'string' && nombre ? nombre : `Jugador ${jugador}`;
}

/**
 * Devuelve la rana del jugador al que le toca mover, o null si no hay turno
 * pendiente o ese jugador no tiene rana.
 * @param {import('../modelo/partida.js').Partida} partida
 * @returns {import('../modelo/partida.js').Rana|null}
 */
export function ranaDelTurno(partida) {
  if (!partida || partida.turnoJugador === null || partida.turnoJugador === undefined) {
    return null;
  }

  const ranas = Array.isArray(partida.ranas) ? partida.ranas : [];
  return ranas.find((rana) => rana.jugador === partida.turnoJugador) ?? null;
}

/**
 * Calcula el número de sector (cuadrante) de una casilla: la posición del
 * cuadrante en la lista + 1, o null si la casilla está fuera de todo cuadrante.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @param {number} x
 * @param {number} y
 * @returns {number|null}
 */
export function calcularSectorRana(mapa, x, y) {
  if (
    !mapa ||
    !Number.isInteger(mapa.ancho) ||
    !Number.isInteger(mapa.alto) ||
    !Array.isArray(mapa.cuadrantes) ||
    x < 0 ||
    y < 0 ||
    x >= mapa.ancho ||
    y >= mapa.alto
  ) {
    return null;
  }

  const posicion = crearIndiceCuadrantes(mapa)[y * mapa.ancho + x];
  return posicion >= 0 ? posicion + 1 : null;
}

/**
 * Comprueba si un jugador puede mover su rana en la oleada actual.
 * @param {import('../modelo/partida.js').Partida} partida
 * @returns {{ok:true}|{ok:false, error:string}}
 */
export function comprobarTurnoRana(partida) {
  if (!partida || !partida.mapa || !Array.isArray(partida.ranas)) {
    return { ok: false, error: 'No hay una partida en curso.' };
  }

  if (partida.turnoJugador === null || partida.turnoJugador === undefined) {
    return { ok: false, error: CLAVE_TURNO_COMPLETO };
  }

  const rana = ranaDelTurno(partida);

  if (!rana) {
    return {
      ok: false,
      error: `El jugador ${partida.turnoJugador} no tiene rana en el mapa.`,
    };
  }

  return { ok: true };
}

/**
 * Comprueba si la oleada se puede finalizar: todas las ranas deben haber
 * movido (turnoJugador en null). Si falta algún turno, devuelve el error
 * indicando de quién es.
 * @param {import('../modelo/partida.js').Partida} partida
 * @returns {{ok:true}|{ok:false, error:string}}
 */
export function comprobarOleadaFinalizable(partida) {
  if (!partida || !partida.mapa || !Array.isArray(partida.ranas)) {
    return { ok: false, error: 'No hay una partida en curso.' };
  }

  if (partida.turnoJugador === null || partida.turnoJugador === undefined) {
    return { ok: true };
  }

  const rana = ranaDelTurno(partida);

  if (!rana) {
    return {
      ok: false,
      error: `El jugador ${partida.turnoJugador} no tiene rana en el mapa.`,
    };
  }

  return {
    ok: false,
    error: `Todavía falta por mover la rana de ${nombreJugador(partida, partida.turnoJugador)}.`,
  };
}

/**
 * Mueve la rana de un jugador a una casilla destino y avanza el turno al
 * siguiente jugador con rana (o lo deja en null si ya han movido todos).
 * Mover a la propia casilla cuenta como pasar turno.
 * @param {import('../modelo/partida.js').Partida} partida
 * @param {number} jugador
 * @param {number} x
 * @param {number} y
 * @returns {{ok:true, partida:import('../modelo/partida.js').Partida, rana:import('../modelo/partida.js').Rana, paso:boolean}|{ok:false, error:string, partida:import('../modelo/partida.js').Partida}}
 */
export function moverRana(partida, jugador, x, y) {
  if (!partida || !partida.mapa || !Array.isArray(partida.ranas)) {
    return { ok: false, error: 'No hay una partida en curso.', partida };
  }

  if (partida.turnoJugador === null || partida.turnoJugador === undefined) {
    return { ok: false, error: CLAVE_TURNO_COMPLETO, partida };
  }

  if (Number(jugador) !== partida.turnoJugador) {
    return {
      ok: false,
      error: `No es el turno de ${nombreJugador(partida, Number(jugador))}: le toca a ${nombreJugador(partida, partida.turnoJugador)}.`,
      partida,
    };
  }

  const turno = partida.turnoJugador;
  const rana = partida.ranas.find((candidata) => candidata.jugador === turno);

  if (!rana) {
    return {
      ok: false,
      error: `El jugador ${turno} no tiene rana en el mapa.`,
      partida,
    };
  }

  const destinoX = Number(x);
  const destinoY = Number(y);
  const mapa = partida.mapa;

  if (
    !Number.isInteger(destinoX) ||
    !Number.isInteger(destinoY) ||
    destinoX < 0 ||
    destinoY < 0 ||
    destinoX >= mapa.ancho ||
    destinoY >= mapa.alto
  ) {
    return {
      ok: false,
      error: 'La casilla de destino está fuera del mapa.',
      partida,
    };
  }

  const paso = destinoX === rana.x && destinoY === rana.y;
  let ranaMovida = rana;

  if (!paso) {
    const otraRana = partida.ranas.some(
      (candidata) =>
        candidata.jugador !== turno && candidata.x === destinoX && candidata.y === destinoY,
    );

    if (otraRana) {
      return { ok: false, error: 'Otra rana ocupa esa casilla.', partida };
    }

    const ciguenas = Array.isArray(partida.ciguenas) ? partida.ciguenas : [];
    const ciguena = ciguenas.some(
      (candidata) => candidata.x === destinoX && candidata.y === destinoY,
    );

    if (ciguena) {
      return { ok: false, error: 'Una cigüeña ocupa esa casilla.', partida };
    }

    ranaMovida = {
      ...rana,
      x: destinoX,
      y: destinoY,
      sector: calcularSectorRana(mapa, destinoX, destinoY),
    };
  }

  const ranas = paso
    ? partida.ranas
    : partida.ranas.map((candidata) => (candidata.jugador === turno ? ranaMovida : candidata));

  return {
    ok: true,
    partida: {
      ...partida,
      ranas,
      turnoJugador: siguienteJugadorConRana(ranas, partida.jugadores, turno),
    },
    rana: ranaMovida,
    paso,
  };
}
