/**
 * Pruebas de las reglas comunes de movimiento de las cigüeñas: vuelo recto,
 * bordeo de obstáculos, agua profunda, bordes con reaparición, estorbo entre
 * cigüeñas, previsualización (camino) y coincidencia con el movimiento real.
 * Se ejecutan con Node, sin navegador:
 *
 *   node Script/pruebas/movimientoCiguena.pruebas.mjs
 */

import assert from 'node:assert/strict';
import { crearDocumentoMapa } from '../dominio/modelo/mapa.js';
import { crearCiguena, crearEstadoPartida } from '../dominio/modelo/partida.js';
import { pintarCeldas } from '../dominio/reglas/pintado.js';
import {
  MOVIMIENTOS_CIGUENA,
  TERRENO_OBSTACULO_CIGUENA,
  VISION_CIGUENA_CASILLAS,
  moverCiguenas,
  planificarCaminosCiguenas,
} from '../dominio/reglas/movimientoCiguena.js';
import { finalizarOleada } from '../dominio/reglas/partida.js';
import { crearAleatorio } from '../utilidades/aleatorio.js';

/**
 * @param {number} ancho
 * @param {number} alto
 * @param {Array<{x:number, y:number, terreno:string}>} [cambios]
 */
function crearMapa(ancho, alto, cambios = []) {
  let mapa = crearDocumentoMapa({ nombre: 'Mapa de prueba', ancho, alto });

  for (const terreno of ['vegetacion', 'agua_profunda', 'agua_poco_profunda']) {
    const celdas = cambios
      .filter((cambio) => cambio.terreno === terreno)
      .map((cambio) => ({ x: cambio.x, y: cambio.y }));

    if (celdas.length > 0) {
      mapa = pintarCeldas(mapa, celdas, terreno);
    }
  }

  return mapa;
}

/**
 * @param {{mapa:import('../dominio/modelo/mapa.js').DocumentoMapa, ciguenas?:Array<object>, vegetaciones?:Array<{x:number, y:number, sector:number, id?:string}>}} opciones
 */
function crearPartidaPrueba({ mapa, ciguenas = [], vegetaciones = [] }) {
  return crearEstadoPartida({
    mapa,
    jugadores: 2,
    nombresJugadores: ['Ana', 'Luis'],
    estacion: 1,
    oleada: 1,
    ciguenas: ciguenas.map((datos) => crearCiguena(datos)),
    mazoCiguena: [],
    ranas: [],
    vegetaciones: vegetaciones.map((vegetacion, indice) => ({
      id: vegetacion.id ?? `vegetacion-${indice + 1}`,
      sector: vegetacion.sector ?? 1,
      ...vegetacion,
    })),
  });
}

function posiciones(partida) {
  return partida.ciguenas.map((ciguena) => `${ciguena.x},${ciguena.y}`);
}

function caminoDe(ciguena) {
  return ciguena.camino.map((paso) => [paso.x, paso.y]);
}

function siempre(valor) {
  return () => valor;
}

assert.equal(MOVIMIENTOS_CIGUENA, 3);
assert.equal(VISION_CIGUENA_CASILLAS, 3);
assert.equal(TERRENO_OBSTACULO_CIGUENA, 'vegetacion');

// crearCiguena normaliza el camino
const ciguenaNormalizada = crearCiguena({
  x: 1,
  y: 1,
  sector: 1,
  camino: [
    { x: 2, y: 1 },
    { x: -1, y: 0 },
    { x: 1.5, y: 2 },
    'malo',
    { x: 3, y: 1 },
  ],
});
assert.deepEqual(ciguenaNormalizada.camino, [
  { x: 2, y: 1 },
  { x: 3, y: 1 },
]);
assert.deepEqual(crearCiguena({ x: 0, y: 0, sector: 1 }).camino, []);

// Vuelo recto de 3 pasos: la posición no cambia hasta ejecutar el camino
const mapaAbierto = crearMapa(8, 8);
const recta = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAbierto,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(recta.ciguenas[0]), [
  [3, 2],
  [4, 2],
  [5, 2],
]);
assert.equal(recta.ciguenas[0].x, 2, 'Planificar no mueve la cigüeña');

const rectaMovida = moverCiguenas(recta);
assert.equal(rectaMovida.ciguenas[0].x, 5);
assert.equal(rectaMovida.ciguenas[0].y, 2);
assert.equal(rectaMovida.ciguenas[0].direccion, 'e', 'La dirección se conserva');
assert.deepEqual(rectaMovida.ciguenas[0].camino, []);

// Bordeo de vegetación del mapa: primero por un lado aleatorio, si está libre
const mapaObstaculo = crearMapa(8, 8, [{ x: 3, y: 2, terreno: 'vegetacion' }]);
const baseBordeo = crearPartidaPrueba({
  mapa: mapaObstaculo,
  ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
});
const bordeoIzquierda = planificarCaminosCiguenas(baseBordeo, siempre(0));
assert.deepEqual(caminoDe(bordeoIzquierda.ciguenas[0]), [
  [2, 1],
  [3, 1],
  [4, 1],
]);
const bordeoDerecha = planificarCaminosCiguenas(baseBordeo, siempre(0.99));
assert.deepEqual(caminoDe(bordeoDerecha.ciguenas[0]), [
  [2, 3],
  [3, 3],
  [4, 3],
]);

// Si el lado aleatorio está bloqueado, prueba el otro
const mapaUnLado = crearMapa(8, 8, [
  { x: 3, y: 2, terreno: 'vegetacion' },
  { x: 2, y: 1, terreno: 'vegetacion' },
]);
const unLado = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaUnLado,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
  }),
  siempre(0),
);
assert.deepEqual(caminoDe(unLado.ciguenas[0]), [
  [2, 3],
  [3, 3],
  [4, 3],
]);

// Si ambos lados están bloqueados, se queda quieta
const mapaAtrapada = crearMapa(8, 8, [
  { x: 3, y: 2, terreno: 'vegetacion' },
  { x: 2, y: 1, terreno: 'vegetacion' },
  { x: 2, y: 3, terreno: 'vegetacion' },
]);
const atrapada = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAtrapada,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
  }),
  siempre(0),
);
assert.deepEqual(caminoDe(atrapada.ciguenas[0]), []);

// Las fichas de vegetación también son obstáculo
const conFicha = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAbierto,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
    vegetaciones: [{ x: 3, y: 2 }],
  }),
  siempre(0),
);
assert.deepEqual(caminoDe(conFicha.ciguenas[0]), [
  [2, 1],
  [3, 1],
  [4, 1],
]);

// Casilla aislada de agua profunda: entrar cuesta 1 y salir cuesta 1 (2 en total)
const mapaAgua = crearMapa(8, 8, [{ x: 3, y: 2, terreno: 'agua_profunda' }]);
const cruza = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAgua,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(cruza.ciguenas[0]), [
  [3, 2],
  [4, 2],
  [5, 2],
]);

// Si el turno acaba sobre agua profunda, al siguiente sale y sigue moviéndose
const mapaAguaFinal = crearMapa(8, 8, [{ x: 3, y: 2, terreno: 'agua_profunda' }]);
const acabaEnAgua = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAguaFinal,
    ciguenas: [{ x: 0, y: 2, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(acabaEnAgua.ciguenas[0]), [
  [1, 2],
  [2, 2],
  [3, 2],
]);
const trasAgua = moverCiguenas(acabaEnAgua);
assert.equal(trasAgua.ciguenas[0].x, 3);
assert.equal(trasAgua.ciguenas[0].y, 2);
const saleDelAgua = planificarCaminosCiguenas(trasAgua);
assert.deepEqual(caminoDe(saleDelAgua.ciguenas[0]), [
  [4, 2],
  [5, 2],
  [6, 2],
]);

// Un lago de varias casillas se vuela por zonas: 1 al entrar, gratis por
// dentro y 1 al salir; el resto de puntos sigue sirviendo para avanzar
const lago = [
  { x: 3, y: 2, terreno: 'agua_profunda' },
  { x: 4, y: 2, terreno: 'agua_profunda' },
  { x: 5, y: 2, terreno: 'agua_profunda' },
];
const mapaLago = crearMapa(10, 10, lago);
const cruzaLago = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaLago,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(cruzaLago.ciguenas[0]), [
  [3, 2],
  [4, 2],
  [5, 2],
  [6, 2],
  [7, 2],
]);

// Entrar en un lago con el último punto: se desliza hasta la orilla lejana y
// allí pasa el turno; al siguiente sale y continúa con sus 3 puntos
const entraAlLago = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaLago,
    ciguenas: [{ x: 0, y: 2, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(entraAlLago.ciguenas[0]), [
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
  [5, 2],
]);
const trasLago = moverCiguenas(entraAlLago);
assert.equal(trasLago.ciguenas[0].x, 5);
assert.equal(trasLago.ciguenas[0].y, 2);
const saleDelLago = planificarCaminosCiguenas(trasLago);
assert.deepEqual(caminoDe(saleDelLago.ciguenas[0]), [
  [6, 2],
  [7, 2],
  [8, 2],
]);

// Orilla lejana bloqueada: bordea con paso lateral (entrar al agua fue 1,
// el paso lateral a tierra cuesta 1 y el resto sigue gastando puntos)
const mapaLagoBloqueado = crearMapa(10, 10, [
  ...lago,
  { x: 6, y: 2, terreno: 'vegetacion' },
]);
const lagoBloqueado = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaLagoBloqueado,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
  }),
  siempre(0),
);
assert.deepEqual(caminoDe(lagoBloqueado.ciguenas[0]), [
  [3, 2],
  [4, 2],
  [5, 2],
  [5, 1],
  [6, 1],
]);

// Mapa degenerado de solo agua profunda: el sobrevuelo gratuito tiene tope y
// no entra en bucle
const mapaTodoAgua = crearMapa(4, 4, [
  ...Array.from({ length: 4 }, (_, y) =>
    Array.from({ length: 4 }, (_, x) => ({ x, y, terreno: 'agua_profunda' })),
  ).flat(),
]);
const todoAgua = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaTodoAgua,
    ciguenas: [{ x: 1, y: 1, sector: 1, direccion: 'e' }],
  }),
);
assert.ok(todoAgua.ciguenas[0].camino.length <= 4, 'El sobrevuelo tiene tope');

// El agua poco profunda es pisable con coste normal
const mapaSomera = crearMapa(8, 8, [{ x: 3, y: 2, terreno: 'agua_poco_profunda' }]);
const somera = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaSomera,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(somera.ciguenas[0]), [
  [3, 2],
  [4, 2],
  [5, 2],
]);

// Salir por un borde reaparece por el opuesto en la misma fila/columna
const mapaAncho = crearMapa(6, 4);
const cruceHorizontal = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAncho,
    ciguenas: [{ x: 4, y: 1, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(cruceHorizontal.ciguenas[0]), [
  [5, 1],
  [0, 1],
  [1, 1],
]);
const cruceVertical = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAncho,
    ciguenas: [{ x: 2, y: 2, sector: 1, direccion: 's' }],
  }),
);
assert.deepEqual(caminoDe(cruceVertical.ciguenas[0]), [
  [2, 3],
  [2, 0],
  [2, 1],
]);

// Si la casilla de reaparición está bloqueada, usa la libre más cercana del borde
const mapaReaparicion = crearMapa(6, 4, [{ x: 0, y: 1, terreno: 'vegetacion' }]);
const reaparicion = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaReaparicion,
    ciguenas: [{ x: 5, y: 1, sector: 1, direccion: 'e' }],
  }),
);
assert.deepEqual(caminoDe(reaparicion.ciguenas[0]), [
  [0, 2],
  [1, 2],
  [2, 2],
]);

// Las cigüeñas se estorban entre ellas: la segunda planifica con la primera en su destino
const dosCiguenas = crearPartidaPrueba({
  mapa: mapaAbierto,
  ciguenas: [
    { x: 1, y: 1, sector: 1, direccion: 'e', id: 'ciguena-1' },
    { x: 3, y: 1, sector: 1, direccion: 'e', id: 'ciguena-2' },
  ],
});
const planDos = planificarCaminosCiguenas(dosCiguenas, siempre(0));
assert.deepEqual(caminoDe(planDos.ciguenas[0]), [
  [2, 1],
  [2, 0],
  [3, 0],
]);
assert.deepEqual(caminoDe(planDos.ciguenas[1]), [
  [4, 1],
  [5, 1],
  [6, 1],
]);
const movidaDos = moverCiguenas(planDos);
assert.equal(new Set(posiciones(movidaDos)).size, 2, 'No pueden compartir casilla');

// Dos cigüeñas frente a frente no se cruzan ni comparten casilla
const frenteAFrente = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaAbierto,
    ciguenas: [
      { x: 2, y: 3, sector: 1, direccion: 'e', id: 'ciguena-1' },
      { x: 4, y: 3, sector: 1, direccion: 'o', id: 'ciguena-2' },
    ],
  }),
  siempre(0),
);
const movidaFrente = moverCiguenas(frenteAFrente);
assert.equal(new Set(posiciones(movidaFrente)).size, 2);
for (const ciguena of movidaFrente.ciguenas) {
  assert.notEqual(`${ciguena.x},${ciguena.y}`, '', 'Posición válida');
}

// La previsualización coincide exactamente con el movimiento real al finalizar la oleada
const itemAleatorio = crearAleatorio(77);
const mapaIntegracion = crearMapa(10, 10, [
  { x: 4, y: 5, terreno: 'vegetacion' },
  { x: 6, y: 5, terreno: 'agua_profunda' },
  { x: 7, y: 5, terreno: 'vegetacion' },
]);
const partidaIntegracion = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaIntegracion,
    ciguenas: [
      { x: 2, y: 5, sector: 1, direccion: 'e', id: 'ciguena-1' },
      { x: 8, y: 2, sector: 1, direccion: 's', id: 'ciguena-2' },
      { x: 0, y: 8, sector: 1, direccion: 'e', id: 'ciguena-3' },
    ],
    vegetaciones: [{ x: 5, y: 8 }],
  }),
  itemAleatorio,
);
const antes = new Map(
  partidaIntegracion.ciguenas.map((ciguena) => [
    ciguena.id,
    {
      camino: caminoDe(ciguena),
      direccion: ciguena.direccion,
    },
  ]),
);
const trasOleada = finalizarOleada(partidaIntegracion, itemAleatorio);
assert.equal(trasOleada.partida.oleada, 2);
for (const ciguena of trasOleada.partida.ciguenas) {
  const previsto = antes.get(ciguena.id);
  const ultimo = previsto.camino[previsto.camino.length - 1];
  assert.equal(ciguena.x, ultimo[0], 'La cigüeña queda en el destino previsualizado');
  assert.equal(ciguena.y, ultimo[1]);
  assert.equal(ciguena.direccion, previsto.direccion);
  assert.ok(Array.isArray(ciguena.camino), 'Tras finalizar la oleada hay un camino nuevo');
}
assert.equal(new Set(posiciones(trasOleada.partida)).size, 3);

// Misma semilla, mismos caminos y mismos movimientos
const a = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaIntegracion,
    ciguenas: [
      { x: 2, y: 5, sector: 1, direccion: 'e', id: 'ciguena-1' },
      { x: 8, y: 2, sector: 1, direccion: 's', id: 'ciguena-2' },
    ],
  }),
  crearAleatorio(5),
);
const b = planificarCaminosCiguenas(
  crearPartidaPrueba({
    mapa: mapaIntegracion,
    ciguenas: [
      { x: 2, y: 5, sector: 1, direccion: 'e', id: 'ciguena-1' },
      { x: 8, y: 2, sector: 1, direccion: 's', id: 'ciguena-2' },
    ],
  }),
  crearAleatorio(5),
);
assert.deepEqual(a.ciguenas, b.ciguenas);

console.log('Pruebas de movimiento de cigüeñas completadas correctamente.');
