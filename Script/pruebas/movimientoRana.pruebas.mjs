/**
 * Pruebas de las reglas de movimiento de las ranas: orden de turno por número
 * de jugador, destinos permitidos y bloqueados, pasar turno, sector
 * recalculado, inmutabilidad y bloqueo de Finalizar oleada hasta completar la
 * ronda.
 * Se ejecutan con Node, sin navegador:
 *
 *   node Script/pruebas/movimientoRana.pruebas.mjs
 */

import assert from 'node:assert/strict';
import { crearDocumentoMapa } from '../dominio/modelo/mapa.js';
import { crearEstadoPartida, crearRana } from '../dominio/modelo/partida.js';
import { agregarCuadrante } from '../dominio/reglas/cuadrantes.js';
import { pintarCeldas } from '../dominio/reglas/pintado.js';
import { marcarCasillasSpawn } from '../dominio/reglas/spawns.js';
import { crearPartida, finalizarOleada } from '../dominio/reglas/partida.js';
import {
  calcularSectorRana,
  comprobarOleadaFinalizable,
  comprobarTurnoRana,
  moverRana,
  ranaDelTurno,
} from '../dominio/reglas/movimientoRana.js';
import { crearAleatorio } from '../utilidades/aleatorio.js';

/**
 * @param {{ancho?:number, alto?:number, cuadrantes:Array<{x:number,y:number,ancho:number,alto:number}>, celdasSpawn?:Array<{x:number,y:number}>, celdasNenufar?:Array<{x:number,y:number}>}} opciones
 */
function crearMapaPrueba({
  ancho = 8,
  alto = 8,
  cuadrantes,
  celdasSpawn = [],
  celdasNenufar = [],
}) {
  let mapa = crearDocumentoMapa({ nombre: 'Mapa de prueba', ancho, alto });

  for (const cuadrante of cuadrantes) {
    const resultado = agregarCuadrante(mapa, {
      nombre: `Sector ${mapa.cuadrantes.length + 1}`,
      ...cuadrante,
    });
    assert.equal(resultado.ok, true);
    mapa = resultado.mapa;
  }

  mapa = marcarCasillasSpawn(mapa, celdasSpawn);

  if (celdasNenufar.length > 0) {
    mapa = pintarCeldas(mapa, celdasNenufar, 'nenufar');
  }

  return mapa;
}

const cuatroSectores = [
  { x: 0, y: 0, ancho: 4, alto: 4 },
  { x: 4, y: 0, ancho: 4, alto: 4 },
  { x: 0, y: 4, ancho: 4, alto: 4 },
  { x: 4, y: 4, ancho: 4, alto: 4 },
];

const mapa = crearMapaPrueba({
  cuadrantes: cuatroSectores,
  celdasSpawn: [
    { x: 3, y: 0 },
    { x: 7, y: 0 },
    { x: 0, y: 7 },
    { x: 4, y: 7 },
  ],
  celdasNenufar: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 5, y: 0 },
    { x: 7, y: 7 },
  ],
});
const nombres = ['Ana', 'Luis', 'Marta', 'Pablo'];
const inicio = crearPartida(mapa, 4, nombres, crearAleatorio(77)).partida;

// --- Estado inicial ---------------------------------------------------------

assert.equal(inicio.ranas.length, 4);
assert.equal(
  inicio.turnoJugador,
  1,
  'El turno empieza en el jugador 1, aunque las ranas aparezcan en orden aleatorio',
);
assert.equal(ranaDelTurno(inicio).jugador, 1);
assert.equal(crearEstadoPartida({ mapa, jugadores: 4 }).turnoJugador, null);

// Helpers de sector
assert.equal(calcularSectorRana(mapa, 0, 0), 1);
assert.equal(calcularSectorRana(mapa, 5, 1), 2);
assert.equal(calcularSectorRana(mapa, 6, 6), 4);
assert.equal(calcularSectorRana(mapa, -1, 0), null);
assert.equal(calcularSectorRana(mapa, 8, 0), null);
const mapaSinCuadrantes = crearMapaPrueba({ cuadrantes: [] });
assert.equal(calcularSectorRana(mapaSinCuadrantes, 0, 0), null);
assert.equal(crearRana({ jugador: 1, x: 0, y: 0, sector: null }).sector, null);
assert.equal(crearRana({ jugador: 1, x: 0, y: 0, sector: 0 }).sector, null);

// --- Turno y orden -----------------------------------------------------------

const rechazoAjeno = moverRana(inicio, 2, 0, 1);
assert.equal(rechazoAjeno.ok, false);
assert.match(rechazoAjeno.error, /No es el turno de Luis: le toca a Ana/);
assert.equal(rechazoAjeno.partida, inicio, 'Un rechazo no crea partida nueva');

const rana1 = inicio.ranas.find((rana) => rana.jugador === 1);

// Pasar turno: mover a la propia casilla
const paso1 = moverRana(inicio, 1, rana1.x, rana1.y);
assert.equal(paso1.ok, true);
assert.equal(paso1.paso, true);
assert.equal(paso1.partida.turnoJugador, 2);
assert.equal(paso1.partida.ranas, inicio.ranas, 'Pasar turno comparte la lista de ranas');
assert.equal(ranaDelTurno(paso1.partida).jugador, 2);
assert.equal(inicio.turnoJugador, 1, 'La partida original no se muta');

// El jugador 1 ya no puede volver a mover en la misma oleada
const repetido = moverRana(paso1.partida, 1, rana1.x, rana1.y);
assert.equal(repetido.ok, false);
assert.match(repetido.error, /No es el turno de Ana: le toca a Luis/);

// --- Destinos permitidos y bloqueados ---------------------------------------

const partidaTurno2 = paso1.partida;
const rana2 = partidaTurno2.ranas.find((rana) => rana.jugador === 2);
const otraRana = partidaTurno2.ranas.find((rana) => rana.jugador !== 2);
const ciguena = partidaTurno2.ciguenas[0];

const aOtraRana = moverRana(partidaTurno2, 2, otraRana.x, otraRana.y);
assert.equal(aOtraRana.ok, false);
assert.match(aOtraRana.error, /Otra rana ocupa esa casilla/);

const aCiguena = moverRana(partidaTurno2, 2, ciguena.x, ciguena.y);
assert.equal(aCiguena.ok, false);
assert.match(aCiguena.error, /Una cigüeña ocupa esa casilla/);

const fueraX = moverRana(partidaTurno2, 2, -1, rana2.y);
assert.equal(fueraX.ok, false);
assert.match(fueraX.error, /fuera del mapa/);
const fueraY = moverRana(partidaTurno2, 2, rana2.x, 8);
assert.equal(fueraY.ok, false);
assert.match(fueraY.error, /fuera del mapa/);
const noEntera = moverRana(partidaTurno2, 2, 1.5, 1);
assert.equal(noEntera.ok, false);
assert.match(noEntera.error, /fuera del mapa/);

// Destino libre en otro cuadrante: se permite aunque sea vegetación o agua
const mapaTerrenos = crearMapaPrueba({
  cuadrantes: cuatroSectores,
  celdasNenufar: [{ x: 0, y: 0 }, { x: 1, y: 0 }],
});
let mapaConTerrenos = pintarCeldas(mapaTerrenos, [{ x: 5, y: 5 }], 'agua_profunda');
mapaConTerrenos = pintarCeldas(mapaConTerrenos, [{ x: 6, y: 6 }], 'vegetacion');
const partidaDos = crearPartida(
  mapaConTerrenos,
  2,
  ['Ana', 'Luis'],
  crearAleatorio(12),
).partida;
const jugadorInicial = partidaDos.turnoJugador;
assert.equal(jugadorInicial, 1);
const ranaInicial = ranaDelTurno(partidaDos);

// Busca una casilla libre de cigüeñas y de la otra rana
let destino = { x: 5, y: 5 };
if (
  partidaDos.ciguenas.some((c) => c.x === destino.x && c.y === destino.y) ||
  partidaDos.ranas.some((r) => r.jugador !== jugadorInicial && r.x === destino.x && r.y === destino.y)
) {
  destino = { x: 6, y: 6 };
}
if (
  partidaDos.ciguenas.some((c) => c.x === destino.x && c.y === destino.y) ||
  partidaDos.ranas.some((r) => r.jugador !== jugadorInicial && r.x === destino.x && r.y === destino.y)
) {
  destino = null;
}

if (destino) {
  const mapaOriginal = JSON.stringify(partidaDos.mapa);
  const movida = moverRana(partidaDos, jugadorInicial, destino.x, destino.y);
  assert.equal(movida.ok, true);
  assert.equal(movida.paso, false);
  assert.equal(movida.rana.x, destino.x);
  assert.equal(movida.rana.y, destino.y);
  assert.equal(movida.rana.sector, calcularSectorRana(mapaConTerrenos, destino.x, destino.y));
  assert.equal(movida.partida.mapa, partidaDos.mapa, 'El mapa se comparte sin modificarse');
  assert.equal(JSON.stringify(partidaDos.mapa), mapaOriginal, 'El mapa no se muta');
  assert.equal(partidaDos.ranas.find((r) => r.jugador === jugadorInicial).x, ranaInicial.x);
  assert.equal(movida.partida.ranas.length, partidaDos.ranas.length);
  assert.equal(movida.partida.turnoJugador, 2);
}

// Sector recalculado: dentro de cuadrante, otro cuadrante y fuera de todos
const mapaParcial = crearMapaPrueba({
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
  celdasNenufar: [{ x: 0, y: 0 }, { x: 1, y: 0 }],
});
const partidaParcial = crearPartida(
  mapaParcial,
  2,
  ['Ana', 'Luis'],
  crearAleatorio(21),
).partida;
// Si la cigüeña de spawn (0,0) coincide con una rana, se usa otra casilla libre
const ranaParcial = ranaDelTurno(partidaParcial);
const destinoParcial = { x: 5, y: 5 };
const parcialMovida = moverRana(
  partidaParcial,
  partidaParcial.turnoJugador,
  destinoParcial.x,
  destinoParcial.y,
);
assert.equal(parcialMovida.ok, true);
assert.equal(parcialMovida.rana.sector, null, 'Fuera de todo cuadrante el sector es null');
assert.equal(parcialMovida.partida.ranas.find((r) => r.jugador === ranaParcial.jugador).sector, null);

const parcialVuelta = moverRana(
  parcialMovida.partida,
  parcialMovida.partida.turnoJugador,
  1,
  1,
);
if (parcialVuelta.ok) {
  assert.equal(parcialVuelta.rana.sector, 1, 'De vuelta al cuadrante el sector se recalcula');
}

// --- Jugadores sin rana se saltan -------------------------------------------

const mapaPocos = crearMapaPrueba({
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
  celdasNenufar: [{ x: 0, y: 0 }, { x: 1, y: 0 }],
});
const partidaPocos = crearPartida(mapaPocos, 4, nombres, crearAleatorio(114)).partida;
assert.equal(partidaPocos.ranas.length, 2);
const jugadoresConRana = partidaPocos.ranas.map((r) => r.jugador).sort((a, b) => a - b);
assert.equal(partidaPocos.turnoJugador, jugadoresConRana[0]);

let turnoPocos = partidaPocos;
const ordenTurnos = [];
while (turnoPocos.turnoJugador !== null) {
  const jugador = turnoPocos.turnoJugador;
  ordenTurnos.push(jugador);
  const rana = ranaDelTurno(turnoPocos);
  const paso = moverRana(turnoPocos, jugador, rana.x, rana.y);
  assert.equal(paso.ok, true);
  turnoPocos = paso.partida;
}
assert.deepEqual(ordenTurnos, jugadoresConRana, 'Los jugadores sin rana se saltan');
assert.equal(comprobarTurnoRana(turnoPocos).ok, false);
assert.equal(comprobarOleadaFinalizable(turnoPocos).ok, true);
assert.equal(comprobarOleadaFinalizable(partidaPocos).ok, false);
assert.match(comprobarOleadaFinalizable(partidaPocos).error, /Todavía falta por mover la rana/);

// --- Finalizar oleada bloqueado hasta completar la ronda ---------------------

const bloqueo = finalizarOleada(inicio, crearAleatorio(5));
assert.equal(bloqueo.ok, false);
assert.match(bloqueo.error, /Todavía falta por mover la rana de Ana/);
assert.equal(bloqueo.partida, inicio, 'Finalizar oleada rechazado no crea partida nueva');
assert.deepEqual(
  inicio.ciguenas.map((c) => [c.x, c.y]),
  bloqueo.partida.ciguenas.map((c) => [c.x, c.y]),
  'Las cigüeñas no se mueven si la ronda no está completa',
);

let ronda = inicio;
while (ronda.turnoJugador !== null) {
  const rana = ranaDelTurno(ronda);
  const paso = moverRana(ronda, ronda.turnoJugador, rana.x, rana.y);
  assert.equal(paso.ok, true);
  ronda = paso.partida;
}
assert.equal(ronda.turnoJugador, null);
const fin = finalizarOleada(ronda, crearAleatorio(6));
assert.equal(fin.ok, true);
assert.equal(fin.partida.oleada, 2);
assert.equal(fin.partida.turnoJugador, 1, 'El turno vuelve al jugador 1 en la oleada siguiente');
// moverRana tras completar ronda devuelve error sin lanzar
const trasCompletar = moverRana(ronda, 1, 0, 0);
assert.equal(trasCompletar.ok, false);
assert.match(trasCompletar.error, /ya han movido/);

// Sin ranas en el mapa: la oleada se puede finalizar desde el principio
const mapaSinNenufar = crearMapaPrueba({ cuadrantes: cuatroSectores });
const sinRanas = crearPartida(mapaSinNenufar, 2, ['Ana', 'Luis'], crearAleatorio(9)).partida;
assert.equal(sinRanas.ranas.length, 0);
assert.equal(sinRanas.turnoJugador, null);
assert.equal(comprobarOleadaFinalizable(sinRanas).ok, true);
const finSinRanas = finalizarOleada(sinRanas, crearAleatorio(10));
assert.equal(finSinRanas.ok, true);
assert.equal(finSinRanas.partida.oleada, 2);
assert.equal(finSinRanas.partida.turnoJugador, null);

console.log('Pruebas de movimiento de ranas completadas correctamente.');
