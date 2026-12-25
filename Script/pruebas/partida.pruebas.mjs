/**
 * Pruebas del dominio del modo juego: tabla de apariciones, estaciones,
 * oleadas, colocación aleatoria de cigüeñas, ranas de los jugadores y
 * vegetación inicial.
 * Se ejecutan con Node, sin navegador:
 *
 *   node Script/pruebas/partida.pruebas.mjs
 */

import assert from 'node:assert/strict';
import { crearDocumentoMapa } from '../dominio/modelo/mapa.js';
import {
  LONGITUD_MAXIMA_NOMBRE_JUGADOR,
  crearCiguena,
  crearEstadoPartida,
  normalizarNombresJugadores,
} from '../dominio/modelo/partida.js';
import {
  DIRECCIONES_CIGUENA,
  DIRECCION_CIGUENA_POR_DEFECTO,
  IDS_DIRECCION_CIGUENA,
  IDS_TIPO_CIGUENA,
  MAZO_CIGUENA,
  TAMANO_MAZO_CIGUENA,
  TIPO_CIGUENA_POR_DEFECTO,
  TIPOS_CIGUENA,
  esDireccionCiguenaValida,
  esTipoCiguenaValido,
  obtenerDireccionCiguena,
  obtenerTipoCiguena,
} from '../dominio/constantes/tiposCiguena.js';
import { agregarCuadrante } from '../dominio/reglas/cuadrantes.js';
import { celdasDeRectanguloEnMapa, pintarCeldas } from '../dominio/reglas/pintado.js';
import { marcarCasillasSpawn } from '../dominio/reglas/spawns.js';
import {
  ESTACIONES_CON_APARICION,
  JUGADORES_MAXIMO,
  JUGADORES_MINIMO,
  MAXIMO_CIGUENAS,
  OLEADAS_POR_ESTACION,
  VEGETACIONES_SECTOR_IMPAR,
  VEGETACIONES_SECTOR_PAR,
  aparicionesEnEstacion,
  aparecerCiguena,
  aparecerRanas,
  aparecerVegetaciones,
  calcularDireccionCiguena,
  crearMazoCiguena,
  crearPartida,
  esNumeroJugadoresValido,
  finalizarOleada,
  sectoresConNenufar,
  sectoresConSpawn,
  sectoresConTierra,
  tablaApariciones,
  vegetacionesPorSector,
} from '../dominio/reglas/partida.js';
import { moverRana } from '../dominio/reglas/movimientoRana.js';
import { crearAleatorio } from '../utilidades/aleatorio.js';

/**
 * Genera un nombre de jugador válido para cada posición.
 * @param {number} jugadores
 * @returns {string[]}
 */
function nombresPrueba(jugadores) {
  return Array.from({ length: jugadores }, (_, indice) => `Jugador ${indice + 1}`);
}

/**
 * Pasa turno con todas las ranas (moverlas a su propia casilla) y finaliza la
 * oleada. Comprueba que la ronda se completa y que finalizarOleada la acepta.
 * @param {import('../dominio/modelo/partida.js').Partida} partida
 * @param {()=>number} aleatorio
 * @returns {{ok:true, partida:import('../dominio/modelo/partida.js').Partida, aviso:string|null}}
 */
function finalizarOleadaCompleta(partida, aleatorio) {
  let actual = partida;

  while (actual.turnoJugador !== null && actual.turnoJugador !== undefined) {
    const rana = actual.ranas.find((candidata) => candidata.jugador === actual.turnoJugador);
    assert.ok(rana, 'El turno debe ser de un jugador con rana');
    const movimiento = moverRana(actual, actual.turnoJugador, rana.x, rana.y);
    assert.equal(movimiento.ok, true);
    actual = movimiento.partida;
  }

  const resultado = finalizarOleada(actual, aleatorio);
  assert.equal(resultado.ok, true);
  return resultado;
}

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

const dieciseisCeldas = [
  { x: 0, y: 0 },
  { x: 1, y: 0 },
  { x: 2, y: 0 },
  { x: 3, y: 0 },
  { x: 4, y: 0 },
  { x: 5, y: 0 },
  { x: 6, y: 0 },
  { x: 7, y: 0 },
  { x: 0, y: 4 },
  { x: 1, y: 4 },
  { x: 2, y: 4 },
  { x: 3, y: 4 },
  { x: 4, y: 4 },
  { x: 5, y: 4 },
  { x: 6, y: 4 },
  { x: 7, y: 4 },
];

const mapaCompleto = crearMapaPrueba({
  cuadrantes: cuatroSectores,
  celdasSpawn: dieciseisCeldas,
});

// Catálogo de tipos de cigüeña y composición del mazo
const composicionEsperada = {
  reproductora: 5,
  territorial: 4,
  hambrienta: 3,
  cazadora: 2,
  merodeadora: 2,
};

assert.deepEqual(IDS_TIPO_CIGUENA, [
  'reproductora',
  'territorial',
  'hambrienta',
  'cazadora',
  'merodeadora',
]);
assert.equal(new Set(IDS_TIPO_CIGUENA).size, TIPOS_CIGUENA.length);
assert.equal(esTipoCiguenaValido('reproductora'), true);
assert.equal(esTipoCiguenaValido('inventado'), false);
assert.equal(obtenerTipoCiguena('cazadora').nombre, 'Cazadora');
assert.match(obtenerTipoCiguena('cazadora').color, /^#[0-9a-f]{6}$/);
assert.equal(TAMANO_MAZO_CIGUENA, 16);
assert.equal(TAMANO_MAZO_CIGUENA, MAXIMO_CIGUENAS);
assert.deepEqual(
  Object.fromEntries(MAZO_CIGUENA.map((entrada) => [entrada.tipo, entrada.cantidad])),
  composicionEsperada,
);

/**
 * Cuenta cuántas cartas hay de cada tipo.
 * @param {string[]} cartas
 * @returns {Record<string, number>}
 */
function contarCartas(cartas) {
  const conteo = {};

  for (const carta of cartas) {
    conteo[carta] = (conteo[carta] ?? 0) + 1;
  }

  return conteo;
}

// El mazo tiene la composición exacta, es determinista con semilla y varía de orden
const mazoBarajado = crearMazoCiguena(crearAleatorio(5));
assert.equal(mazoBarajado.length, 16);
assert.deepEqual(contarCartas(mazoBarajado), composicionEsperada);
assert.deepEqual(crearMazoCiguena(crearAleatorio(5)), mazoBarajado);

const ordenesMazo = new Set();
for (let semilla = 1; semilla <= 10; semilla += 1) {
  ordenesMazo.add(crearMazoCiguena(crearAleatorio(semilla)).join(','));
}
assert.ok(ordenesMazo.size > 1, 'El orden del mazo varía con la semilla');

// Normalización del tipo de cigüeña en el modelo
assert.equal(crearCiguena({ x: 0, y: 0, sector: 1, tipo: 'cazadora' }).tipo, 'cazadora');
assert.equal(crearCiguena({ x: 0, y: 0, sector: 1, tipo: 'inventado' }).tipo, TIPO_CIGUENA_POR_DEFECTO);
assert.equal(crearCiguena({ x: 0, y: 0, sector: 1 }).tipo, TIPO_CIGUENA_POR_DEFECTO);

// Catálogo de direcciones y normalización en el modelo
assert.deepEqual(IDS_DIRECCION_CIGUENA, ['n', 'e', 's', 'o']);
assert.deepEqual(
  DIRECCIONES_CIGUENA.map((direccion) => direccion.angulo),
  [0, 90, 180, 270],
);
assert.equal(DIRECCION_CIGUENA_POR_DEFECTO, 'n');
assert.equal(esDireccionCiguenaValida('e'), true);
assert.equal(esDireccionCiguenaValida('ne'), false);
assert.equal(obtenerDireccionCiguena('s').nombre, 'Sur');
assert.equal(obtenerDireccionCiguena('inventada'), undefined);
assert.ok(TIPOS_CIGUENA.every((tipo) => typeof tipo.imagen === 'string' && tipo.imagen.endsWith(`${tipo.nombre}.png`)));
assert.equal(crearCiguena({ x: 0, y: 0, sector: 1, direccion: 'e' }).direccion, 'e');
assert.equal(crearCiguena({ x: 0, y: 0, sector: 1, direccion: 'ne' }).direccion, DIRECCION_CIGUENA_POR_DEFECTO);
assert.equal(crearCiguena({ x: 0, y: 0, sector: 1 }).direccion, DIRECCION_CIGUENA_POR_DEFECTO);

// Dirección de aparición: mira hacia dentro según el borde más cercano
const mapa8x8 = { ancho: 8, alto: 8 };
assert.equal(calcularDireccionCiguena(mapa8x8, 0, 4), 'e', 'Borde izquierdo mira al este');
assert.equal(calcularDireccionCiguena(mapa8x8, 7, 4), 'o', 'Borde derecho mira al oeste');
assert.equal(calcularDireccionCiguena(mapa8x8, 4, 0), 's', 'Borde superior mira al sur');
assert.equal(calcularDireccionCiguena(mapa8x8, 4, 7), 'n', 'Borde inferior mira al norte');
assert.equal(calcularDireccionCiguena(mapa8x8, 0, 0), 'e', 'Esquina superior izquierda: empate con prioridad horizontal');
assert.equal(calcularDireccionCiguena(mapa8x8, 7, 0), 'o', 'Esquina superior derecha: empate con prioridad horizontal');
assert.equal(calcularDireccionCiguena(mapa8x8, 0, 7), 'e', 'Esquina inferior izquierda: empate con prioridad horizontal');
assert.equal(calcularDireccionCiguena(mapa8x8, 7, 7), 'o', 'Esquina inferior derecha: empate con prioridad horizontal');
assert.equal(calcularDireccionCiguena(mapa8x8, 2, 2), 'e', 'Empate izquierda/arriba: gana el eje horizontal');
assert.equal(calcularDireccionCiguena(mapa8x8, 5, 5), 'o', 'Empate derecha/abajo: gana el eje horizontal');
assert.equal(calcularDireccionCiguena({ ancho: 5, alto: 5 }, 2, 1), 's', 'Centrado en horizontal pero cerca de arriba');
assert.equal(calcularDireccionCiguena({ ancho: 5, alto: 5 }, 2, 3), 'n', 'Centrado en horizontal pero cerca de abajo');
assert.equal(calcularDireccionCiguena({ ancho: 5, alto: 5 }, 2, 2), 'n', 'Centro exacto mira al norte');
assert.equal(calcularDireccionCiguena({ ancho: 1, alto: 1 }, 0, 0), 'n', 'Mapa de una casilla mira al norte');
assert.equal(calcularDireccionCiguena({ ancho: 9, alto: 9 }, 4, 4), 'n', 'Centro exacto de un mapa impar mira al norte');
assert.equal(calcularDireccionCiguena(null, 0, 0), DIRECCION_CIGUENA_POR_DEFECTO);

// aparecerCiguena sin cartas en el mazo falla sin tocar la partida
const partidaSinMazo = crearEstadoPartida({
  mapa: mapaCompleto,
  jugadores: 4,
  nombresJugadores: nombresPrueba(4),
});
assert.deepEqual(partidaSinMazo.mazoCiguena, []);
const resultadoSinMazo = aparecerCiguena(partidaSinMazo, crearAleatorio(1));
assert.equal(resultadoSinMazo.ok, false);
assert.match(resultadoSinMazo.error, /mazo de cigüeñas está agotado/);
assert.equal(resultadoSinMazo.partida, partidaSinMazo);

// Tabla de apariciones por número de jugadores
const esperadas = {
  2: [4, 5, 3, 4],
  3: [4, 5, 3, 4],
  4: [4, 5, 3, 4],
  5: [4, 5, 3, 4],
  6: [5, 4, 4, 3],
  7: [6, 3, 3, 4],
  8: [7, 3, 4, 2],
};

assert.equal(JUGADORES_MINIMO, 2);
assert.equal(JUGADORES_MAXIMO, 8);
assert.equal(OLEADAS_POR_ESTACION, 3);
assert.equal(ESTACIONES_CON_APARICION, 4);
assert.equal(MAXIMO_CIGUENAS, 16);
assert.equal(VEGETACIONES_SECTOR_IMPAR, 3);
assert.equal(VEGETACIONES_SECTOR_PAR, 4);
assert.equal(vegetacionesPorSector(1), 3);
assert.equal(vegetacionesPorSector(2), 4);
assert.equal(vegetacionesPorSector(3), 3);

for (const [jugadores, tablaEsperada] of Object.entries(esperadas)) {
  const numero = Number(jugadores);
  assert.equal(esNumeroJugadoresValido(numero), true);
  assert.deepEqual([...tablaApariciones(numero)], tablaEsperada);
  assert.equal(
    tablaEsperada.reduce((total, cantidad) => total + cantidad, 0),
    16,
    `La tabla de ${numero} jugadores debe sumar 16 cigüeñas`,
  );

  for (let estacion = 1; estacion <= 4; estacion += 1) {
    assert.equal(aparicionesEnEstacion(numero, estacion), tablaEsperada[estacion - 1]);
  }

  assert.equal(aparicionesEnEstacion(numero, 5), 0);
  assert.equal(aparicionesEnEstacion(numero, 0), 0);
}

assert.deepEqual([...tablaApariciones(5)], [...tablaApariciones(4)]);
assert.equal(esNumeroJugadoresValido(1), false);
assert.equal(esNumeroJugadoresValido(9), false);
assert.equal(esNumeroJugadoresValido(3.5), false);
assert.throws(() => tablaApariciones(1));
assert.throws(() => tablaApariciones(9));
assert.throws(() => crearPartida(mapaCompleto, 9, nombresPrueba(9)), /entre 2 y 8/);

// Nombres de jugadores: normalización defensiva y validación estricta en crearPartida
assert.equal(LONGITUD_MAXIMA_NOMBRE_JUGADOR, 24);
assert.deepEqual(normalizarNombresJugadores(undefined, 2), ['Jugador 1', 'Jugador 2']);
assert.deepEqual(normalizarNombresJugadores([' Ana ', 'Luis'], 4), [
  'Ana',
  'Luis',
  'Jugador 3',
  'Jugador 4',
]);
assert.deepEqual(normalizarNombresJugadores(['  ', null, 7, 'Eva'], 4), [
  'Jugador 1',
  'Jugador 2',
  'Jugador 3',
  'Eva',
]);
assert.deepEqual(normalizarNombresJugadores(['Ana', 'Luis', 'Extra'], 2), ['Ana', 'Luis']);
assert.deepEqual(normalizarNombresJugadores(['a'.repeat(40)], 1), ['a'.repeat(24)]);
assert.deepEqual(normalizarNombresJugadores([`  ${'b'.repeat(30)}  `], 1), ['b'.repeat(24)]);

assert.throws(() => crearPartida(mapaCompleto, 4), /Faltan los nombres de los jugadores/);
assert.throws(
  () => crearPartida(mapaCompleto, 4, ['Ana', 'Luis']),
  /Falta el nombre del jugador 3/,
);
assert.throws(
  () => crearPartida(mapaCompleto, 4, ['Ana', '   ', 'Eva', 'Sol']),
  /Falta el nombre del jugador 2/,
);
assert.throws(
  () => crearPartida(mapaCompleto, 4, ['Ana', 'Luis', 'Eva', 5]),
  /Falta el nombre del jugador 4/,
);

// Sectores con casillas de spawn
const sectores = sectoresConSpawn(mapaCompleto);
assert.equal(sectores.length, 4);
assert.deepEqual(
  sectores.map((sector) => sector.sector),
  [1, 2, 3, 4],
);
assert.ok(sectores.every((sector) => sector.casillas.length === 4));

// Aparición al crear la partida (estación 1)
const aleatorio = crearAleatorio(1234);
const nombresInicio = ['Ana', 'Luis', 'Eva', 'Sol'];
const inicio = crearPartida(mapaCompleto, 4, nombresInicio, aleatorio);
assert.equal(inicio.aviso, null);
assert.equal(inicio.partida.estacion, 1);
assert.equal(inicio.partida.oleada, 1);
assert.equal(inicio.partida.jugadores, 4);
assert.deepEqual(inicio.partida.nombresJugadores, nombresInicio);
assert.notEqual(inicio.partida.nombresJugadores, nombresInicio, 'La partida copia la lista de nombres');
assert.equal(inicio.partida.ciguenas.length, 4);
assert.ok(
  inicio.partida.ciguenas.every((ciguena) => Array.isArray(ciguena.camino)),
  'Al crear la partida cada cigüeña ya tiene planificado su primer camino',
);
assert.equal(inicio.partida.mazoCiguena.length, 16 - 4, 'Cada cigüeña aparición roba una carta');
assert.equal(inicio.partida.ciguenas.length + inicio.partida.mazoCiguena.length, TAMANO_MAZO_CIGUENA);
assert.deepEqual(
  contarCartas([
    ...inicio.partida.ciguenas.map((ciguena) => ciguena.tipo),
    ...inicio.partida.mazoCiguena,
  ]),
  composicionEsperada,
  'Las cigüeñas aparecidas más las cartas restantes forman la composición del mazo',
);
assert.equal(inicio.partida.ranas.length, 0, 'Sin nenúfares no aparece ninguna rana');
assert.deepEqual(inicio.avisosRanas, ['No hay nenúfares libres: no aparece ninguna rana.']);

// Todas las cigüeñas caen en casillas de spawn, sin repetir casilla, con su sector y número
const clavesIniciales = new Set();
for (const ciguena of inicio.partida.ciguenas) {
  const clave = `${ciguena.x},${ciguena.y}`;
  assert.equal(clavesIniciales.has(clave), false, 'No puede haber dos cigüeñas en la misma casilla');
  clavesIniciales.add(clave);

  const indice = ciguena.y * mapaCompleto.ancho + ciguena.x;
  assert.equal(mapaCompleto.casillasSpawn[indice], true);
  assert.equal(ciguena.estacion, 1);
  assert.equal(ciguena.sector, Math.floor(ciguena.x / 4) + (ciguena.y >= 4 ? 3 : 1));
  assert.equal(ciguena.numeroCasilla, mapaCompleto.numerosCasillaSpawn[indice]);
  assert.equal(esTipoCiguenaValido(ciguena.tipo), true, 'Cada cigüeña tiene un tipo del catálogo');
  assert.equal(esDireccionCiguenaValida(ciguena.direccion), true, 'Cada cigüeña tiene una dirección válida');
  assert.equal(
    ciguena.direccion,
    calcularDireccionCiguena(mapaCompleto, ciguena.x, ciguena.y),
    'La dirección depende de la casilla de spawn',
  );
  assert.ok(ciguena.id.startsWith('ciguena-'));
}

// Vegetación inicial: 3 fichas por sector impar y 4 por sector par (14 en total)
assert.equal(inicio.avisosVegetacion.length, 0);
assert.equal(inicio.partida.vegetaciones.length, 14);

const clavesVegetacion = new Set();
const vegetacionPorSector = new Map();

for (const vegetacion of inicio.partida.vegetaciones) {
  const clave = `${vegetacion.x},${vegetacion.y}`;
  assert.equal(clavesVegetacion.has(clave), false, 'No puede haber dos vegetaciones en la misma casilla');
  clavesVegetacion.add(clave);

  const indice = vegetacion.y * mapaCompleto.ancho + vegetacion.x;
  assert.equal(mapaCompleto.terrenos[indice], 'tierra');
  assert.notEqual(mapaCompleto.casillasSpawn[indice], true);
  assert.equal(vegetacion.sector, Math.floor(vegetacion.x / 4) + (vegetacion.y >= 4 ? 3 : 1));
  assert.ok(vegetacion.id.startsWith('vegetacion-'));
  vegetacionPorSector.set(vegetacion.sector, (vegetacionPorSector.get(vegetacion.sector) ?? 0) + 1);
}

assert.deepEqual(
  [...vegetacionPorSector.entries()].sort((a, b) => a[0] - b[0]),
  [
    [1, 3],
    [2, 4],
    [3, 3],
    [4, 4],
  ],
);

// El mismo aleatorio produce la misma partida
const repetida = crearPartida(mapaCompleto, 4, nombresInicio, crearAleatorio(1234));
assert.deepEqual(repetida.partida.nombresJugadores, inicio.partida.nombresJugadores);
assert.deepEqual(
  repetida.partida.ciguenas.map((ciguena) => [ciguena.x, ciguena.y, ciguena.tipo, ciguena.direccion]),
  inicio.partida.ciguenas.map((ciguena) => [ciguena.x, ciguena.y, ciguena.tipo, ciguena.direccion]),
);
assert.deepEqual(repetida.partida.mazoCiguena, inicio.partida.mazoCiguena);
assert.deepEqual(
  repetida.partida.vegetaciones.map((vegetacion) => [vegetacion.x, vegetacion.y]),
  inicio.partida.vegetaciones.map((vegetacion) => [vegetacion.x, vegetacion.y]),
);

// El original no se muta al avanzar las oleadas
const ciguenasOriginales = inicio.partida.ciguenas.length;
const trasPrimeraOleada = finalizarOleadaCompleta(inicio.partida, crearAleatorio(7));
assert.equal(inicio.partida.oleada, 1);
assert.equal(inicio.partida.ciguenas.length, ciguenasOriginales);
assert.equal(trasPrimeraOleada.partida.oleada, 2);
assert.equal(trasPrimeraOleada.partida.estacion, 1);
assert.equal(trasPrimeraOleada.partida.ciguenas.length, 4);
assert.equal(trasPrimeraOleada.aviso, null);
assert.deepEqual(trasPrimeraOleada.partida.nombresJugadores, nombresInicio);
assert.deepEqual(trasPrimeraOleada.partida.ranas, inicio.partida.ranas);

// Progresión completa: estación 1 (4) → estación 2 (+5) → 3 (+3) → 4 (+4) → 5 (sin apariciones)
const trasSegundaOleada = finalizarOleadaCompleta(trasPrimeraOleada.partida, crearAleatorio(8));
assert.equal(trasSegundaOleada.partida.oleada, 3);

const estacion2 = finalizarOleadaCompleta(trasSegundaOleada.partida, crearAleatorio(9));
assert.equal(estacion2.partida.estacion, 2);
assert.equal(estacion2.partida.oleada, 1);
assert.equal(estacion2.partida.ciguenas.length, 9);
assert.equal(
  estacion2.partida.ciguenas.filter((ciguena) => ciguena.estacion === 2).length,
  5,
);

let actual = estacion2.partida;
let avanceAleatorio = crearAleatorio(10);
for (let i = 0; i < 2; i += 1) {
  actual = finalizarOleadaCompleta(actual, avanceAleatorio).partida;
}
assert.equal(actual.oleada, 3);

const estacion3 = finalizarOleadaCompleta(actual, avanceAleatorio);
assert.equal(estacion3.partida.estacion, 3);
assert.equal(estacion3.partida.oleada, 1);
assert.equal(estacion3.partida.ciguenas.length, 12);

actual = estacion3.partida;
for (let i = 0; i < 2; i += 1) {
  actual = finalizarOleadaCompleta(actual, avanceAleatorio).partida;
}
const estacion4 = finalizarOleadaCompleta(actual, avanceAleatorio);
assert.equal(estacion4.partida.estacion, 4);
assert.equal(estacion4.partida.ciguenas.length, 16);
assert.equal(MAXIMO_CIGUENAS, 16);
assert.equal(estacion4.partida.mazoCiguena.length, 0, 'La partida completa agota el mazo');
assert.deepEqual(
  contarCartas(estacion4.partida.ciguenas.map((ciguena) => ciguena.tipo)),
  composicionEsperada,
  'Las 16 cigüeñas de la partida reparten exactamente las cartas del mazo',
);

// Ninguna casilla se repitió, todas están dentro del mapa y ninguna pisa vegetación
const clavesFinales = new Set();
const clavesVegetacionFinal = new Set(
  estacion4.partida.vegetaciones.map((vegetacion) => `${vegetacion.x},${vegetacion.y}`),
);
for (const ciguena of estacion4.partida.ciguenas) {
  const clave = `${ciguena.x},${ciguena.y}`;
  assert.equal(clavesFinales.has(clave), false, 'Dos cigüeñas no pueden compartir casilla');
  clavesFinales.add(clave);
  assert.ok(ciguena.x >= 0 && ciguena.x < mapaCompleto.ancho);
  assert.ok(ciguena.y >= 0 && ciguena.y < mapaCompleto.alto);
  const indice = ciguena.y * mapaCompleto.ancho + ciguena.x;
  assert.notEqual(mapaCompleto.terrenos[indice], 'vegetacion');
  assert.equal(clavesVegetacionFinal.has(clave), false, 'Una cigüeña no puede estar sobre una ficha de vegetación');
}
assert.equal(clavesFinales.size, 16);

// A partir de la estación 5 no aparecen más cigüeñas pero el juego continúa
actual = estacion4.partida;
for (let i = 0; i < 2; i += 1) {
  actual = finalizarOleadaCompleta(actual, avanceAleatorio).partida;
}
const estacion5 = finalizarOleadaCompleta(actual, avanceAleatorio);
assert.equal(estacion5.partida.estacion, 5);
assert.equal(estacion5.partida.oleada, 1);
assert.equal(estacion5.partida.ciguenas.length, 16);
assert.equal(estacion5.aviso, null);
assert.deepEqual(estacion5.partida.nombresJugadores, nombresInicio);

const estacion5Oleada2 = finalizarOleadaCompleta(estacion5.partida, avanceAleatorio);
assert.equal(estacion5Oleada2.partida.oleada, 2);

// El orden de los tipos robados varía con la semilla
const ordenesTipos = new Set();
for (let semilla = 1; semilla <= 8; semilla += 1) {
  let partidaSemilla = crearPartida(mapaCompleto, 8, nombresPrueba(8), crearAleatorio(semilla)).partida;
  let aleatorioEstaciones = crearAleatorio(semilla + 100);

  for (let i = 0; i < 12; i += 1) {
    partidaSemilla = finalizarOleadaCompleta(partidaSemilla, aleatorioEstaciones).partida;
  }

  assert.equal(partidaSemilla.ciguenas.length, 16);
  assert.equal(partidaSemilla.mazoCiguena.length, 0);
  ordenesTipos.add(partidaSemilla.ciguenas.map((ciguena) => ciguena.tipo).join(','));
}
assert.ok(ordenesTipos.size > 1, 'El orden de los tipos robados varía con la semilla');

// Dos cigüeñas pueden aparecer en el mismo sector en la misma estación
const mapaUnSector = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
  celdasSpawn: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
    { x: 3, y: 0 },
  ],
});
const enUnSector = crearPartida(mapaUnSector, 4, nombresPrueba(4), crearAleatorio(21));
assert.equal(enUnSector.aviso, null);
assert.equal(enUnSector.partida.ciguenas.length, 4);
assert.ok(enUnSector.partida.ciguenas.every((ciguena) => ciguena.sector === 1));
assert.equal(new Set(enUnSector.partida.ciguenas.map((ciguena) => `${ciguena.x},${ciguena.y}`)).size, 4);

// Saturación: si no hay casillas libres suficientes, aparecen las que caben y se avisa.
// El resto del mapa es vegetación para que las cigüeñas no puedan salir de sus spawns.
const mapaPequenoBase = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
  celdasSpawn: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ],
});
const mapaPequeno = pintarCeldas(
  mapaPequenoBase,
  celdasDeRectanguloEnMapa(mapaPequenoBase, { x: 0, y: 0, ancho: 4, alto: 4 }).filter(
    (celda) => !(celda.x === 0 && celda.y === 0) && !(celda.x === 1 && celda.y === 0),
  ),
  'vegetacion',
);
const saturada = crearPartida(mapaPequeno, 4, nombresPrueba(4), crearAleatorio(33));
assert.equal(saturada.partida.ciguenas.length, 2);
assert.equal(saturada.partida.mazoCiguena.length, 14, 'Las cartas no robadas por saturación se quedan en el mazo');
assert.match(saturada.aviso, /Solo han aparecido 2 de 4 cigüeñas/);

let saturadaActual = saturada.partida;
saturadaActual = finalizarOleadaCompleta(saturadaActual, crearAleatorio(34)).partida;
saturadaActual = finalizarOleadaCompleta(saturadaActual, crearAleatorio(35)).partida;
const estacion2Saturada = finalizarOleadaCompleta(saturadaActual, crearAleatorio(36));
assert.equal(estacion2Saturada.partida.estacion, 2);
assert.equal(estacion2Saturada.partida.ciguenas.length, 2);
assert.match(estacion2Saturada.aviso, /No quedan casillas de spawn libres/);

// Mapa sin casillas de spawn en ningún sector
const mapaSinSpawns = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
});
const sinSpawns = crearPartida(mapaSinSpawns, 4, nombresPrueba(4), crearAleatorio(41));
assert.equal(sinSpawns.partida.ciguenas.length, 0);
assert.equal(sinSpawns.partida.mazoCiguena.length, 16, 'Una colocación fallida no roba cartas');
assert.match(sinSpawns.aviso, /No quedan casillas de spawn libres/);
assert.equal(finalizarOleadaCompleta(sinSpawns.partida, crearAleatorio(42)).partida.oleada, 2);

// Las casillas de spawn fuera de cualquier cuadrante no se usan
const mapaFuera = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 2, alto: 4 }],
  celdasSpawn: [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
  ],
});
const fuera = crearPartida(mapaFuera, 2, nombresPrueba(2), crearAleatorio(51));
assert.equal(fuera.partida.ciguenas.length, 1);
assert.equal(fuera.partida.ciguenas[0].x, 0);
assert.equal(fuera.partida.ciguenas[0].y, 0);
assert.equal(fuera.partida.ciguenas[0].sector, 1);
assert.match(fuera.aviso, /Solo han aparecido 1 de 4 cigüeñas/);

// aparecerCiguena individual respeta el máximo y no muta la partida
let partidaIndividual = crearPartida(mapaCompleto, 4, nombresPrueba(4), crearAleatorio(61)).partida;
while (partidaIndividual.ciguenas.length < MAXIMO_CIGUENAS) {
  const resultado = aparecerCiguena(partidaIndividual, crearAleatorio(62 + partidaIndividual.ciguenas.length));
  assert.equal(resultado.ok, true);
  partidaIndividual = resultado.partida;
}

const llena = aparecerCiguena(partidaIndividual, crearAleatorio(99));
assert.equal(llena.ok, false);
assert.match(llena.error, /máximo de 16 cigüeñas/);
assert.equal(llena.partida, partidaIndividual);

// Sectores con tierra para la vegetación (preparación de la partida)
const sectoresTierra = sectoresConTierra(mapaCompleto);
assert.equal(sectoresTierra.length, 4);
assert.deepEqual(
  sectoresTierra.map((sector) => sector.objetivo),
  [3, 4, 3, 4],
);
assert.ok(sectoresTierra.every((sector) => sector.casillas === 12), 'Cada sector tiene 16 casillas menos 4 de spawn');

// La vegetación no cambia al avanzar las oleadas
let partidaAvance = inicio.partida;
let aleatorioAvance = crearAleatorio(81);
for (let i = 0; i < 12; i += 1) {
  partidaAvance = finalizarOleadaCompleta(partidaAvance, aleatorioAvance).partida;
}
assert.equal(partidaAvance.estacion, 5);
assert.equal(partidaAvance.vegetaciones.length, 14);
assert.equal(partidaAvance.vegetaciones, inicio.partida.vegetaciones, 'La lista de vegetaciones se comparte sin modificarse');

// Saturación de vegetación: sector impar con solo 2 casillas de tierra
const base4x4 = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
  celdasSpawn: [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
  ],
});
const celdas4x4 = celdasDeRectanguloEnMapa(base4x4, { x: 0, y: 0, ancho: 4, alto: 4 });
const mapaPocaTierra = pintarCeldas(
  base4x4,
  celdas4x4.filter((celda) => !(celda.x === 1 && celda.y === 0) && !(celda.x === 1 && celda.y === 1)),
  'agua_poco_profunda',
);
const pocaTierra = crearPartida(mapaPocaTierra, 4, nombresPrueba(4), crearAleatorio(91));
assert.equal(pocaTierra.partida.vegetaciones.length, 2);
assert.equal(pocaTierra.avisosVegetacion.length, 1);
assert.match(pocaTierra.avisosVegetacion[0], /Solo se colocan 2 de 3 vegetaciones en el sector 1/);

// Saturación total: sector sin ninguna casilla de tierra
const mapaSinTierra = pintarCeldas(base4x4, celdas4x4, 'agua_poco_profunda');
const sinTierra = crearPartida(mapaSinTierra, 4, nombresPrueba(4), crearAleatorio(92));
assert.equal(sinTierra.partida.vegetaciones.length, 0);
assert.equal(sinTierra.avisosVegetacion.length, 1);
assert.match(sinTierra.avisosVegetacion[0], /sector 1 no tiene casillas de tierra libres/);

// La vegetación nunca ocupa una casilla con marcador de spawn
// (el cuadrante solo tiene casillas de spawn y agua)
const mapaSinSitio = marcarCasillasSpawn(
  pintarCeldas(mapaSinTierra, celdas4x4.filter((celda) => celda.y === 0), 'tierra'),
  celdas4x4.filter((celda) => celda.y === 0),
);
const sinSitio = crearPartida(mapaSinSitio, 4, nombresPrueba(4), crearAleatorio(93));
assert.equal(sinSitio.partida.vegetaciones.length, 0);
assert.match(sinSitio.avisosVegetacion[0], /sector 1 no tiene casillas de tierra libres/);

// Una segunda tanda no supera la cuota de vegetación de cada sector
const segunda = aparecerVegetaciones(inicio.partida, crearAleatorio(94));
assert.equal(segunda.partida.vegetaciones.length, 14);
assert.deepEqual(segunda.avisos, []);
assert.notEqual(segunda.partida.vegetaciones, inicio.partida.vegetaciones);

// Sectores con nenúfares y aparición de ranas
const mapaNenufares = crearMapaPrueba({
  cuadrantes: cuatroSectores,
  celdasSpawn: [{ x: 0, y: 0 }],
  celdasNenufar: [
    { x: 0, y: 0 }, // también tiene spawn: la rana puede usarlo
    { x: 1, y: 1 },
    { x: 2, y: 2 },
    { x: 5, y: 1 },
    { x: 5, y: 5 },
    { x: 6, y: 5 },
    { x: 7, y: 6 },
  ],
});

const sectoresNenufar = sectoresConNenufar(mapaNenufares);
assert.deepEqual(
  sectoresNenufar.map((sector) => [sector.sector, sector.casillas.length]),
  [
    [1, 3],
    [2, 1],
    [4, 3],
  ],
  'El sector 3 no tiene nenúfares y los nenúfares con spawn se incluyen',
);

const conRanasInicio = crearPartida(mapaNenufares, 4, nombresInicio, crearAleatorio(111));
assert.deepEqual(conRanasInicio.avisosRanas, []);
assert.equal(conRanasInicio.partida.ranas.length, 4);
assert.deepEqual(
  conRanasInicio.partida.ranas.map((rana) => rana.jugador).sort((a, b) => a - b),
  [1, 2, 3, 4],
  'Cada jugador tiene exactamente una rana',
);

const casillasRanas = new Set();
for (const rana of conRanasInicio.partida.ranas) {
  const clave = `${rana.x},${rana.y}`;
  assert.equal(casillasRanas.has(clave), false, 'No puede haber dos ranas en el mismo nenúfar');
  casillasRanas.add(clave);

  const indice = rana.y * mapaNenufares.ancho + rana.x;
  assert.equal(mapaNenufares.terrenos[indice], 'nenufar');
  assert.equal(rana.sector, Math.floor(rana.x / 4) + (rana.y >= 4 ? 3 : 1));
  assert.notEqual(rana.sector, 3, 'Un cuadrante sin nenúfares no recibe ranas');
  assert.ok(rana.id.startsWith('rana-'));
}

// La rana puede aparecer en un nenúfar que también es casilla de spawn
const mapaNenufarSpawn = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
  celdasSpawn: [{ x: 0, y: 0 }],
  celdasNenufar: [{ x: 0, y: 0 }],
});
const ranaEnSpawn = crearPartida(mapaNenufarSpawn, 2, nombresPrueba(2), crearAleatorio(115));
assert.equal(ranaEnSpawn.partida.ranas.length, 1);
assert.equal(ranaEnSpawn.partida.ranas[0].x, 0);
assert.equal(ranaEnSpawn.partida.ranas[0].y, 0);
assert.match(ranaEnSpawn.avisosRanas[0], /Solo aparecen 1 de 2 ranas/);

// Los nenúfares fuera de cualquier cuadrante se ignoran
const mapaNenufarFuera = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 2, alto: 4 }],
  celdasNenufar: [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
  ],
});
assert.equal(sectoresConNenufar(mapaNenufarFuera).length, 1);
assert.equal(sectoresConNenufar(mapaNenufarFuera)[0].casillas.length, 1);
const ranasFuera = crearPartida(mapaNenufarFuera, 2, nombresPrueba(2), crearAleatorio(116));
assert.equal(ranasFuera.partida.ranas.length, 1);
assert.equal(ranasFuera.partida.ranas[0].x, 0);
assert.match(ranasFuera.avisosRanas[0], /Solo aparecen 1 de 2 ranas/);

// Determinismo con la misma semilla y orden de jugadores barajado
const repetidaRanas = crearPartida(mapaNenufares, 4, nombresInicio, crearAleatorio(111));
assert.deepEqual(
  repetidaRanas.partida.ranas.map((rana) => [rana.jugador, rana.x, rana.y, rana.sector]),
  conRanasInicio.partida.ranas.map((rana) => [rana.jugador, rana.x, rana.y, rana.sector]),
);
assert.deepEqual(repetidaRanas.avisosRanas, []);

const ordenesRanas = new Set();
for (let semilla = 1; semilla <= 12; semilla += 1) {
  const partidaSemilla = crearPartida(mapaNenufares, 4, nombresInicio, crearAleatorio(semilla));
  ordenesRanas.add(partidaSemilla.partida.ranas.map((rana) => rana.jugador).join(','));
}
assert.ok(ordenesRanas.size > 1, 'El orden de aparición de las ranas varía con la semilla');

// Saturación parcial: hay 2 nenúfares para 4 jugadores
const mapaPocosNenufares = crearMapaPrueba({
  ancho: 4,
  alto: 4,
  cuadrantes: [{ x: 0, y: 0, ancho: 4, alto: 4 }],
  celdasNenufar: [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ],
});
const pocasRanas = crearPartida(mapaPocosNenufares, 4, nombresPrueba(4), crearAleatorio(114));
assert.equal(pocasRanas.partida.ranas.length, 2);
assert.equal(new Set(pocasRanas.partida.ranas.map((rana) => rana.jugador)).size, 2);
assert.equal(pocasRanas.avisosRanas.length, 1);
assert.match(pocasRanas.avisosRanas[0], /Solo aparecen 2 de 4 ranas/);

// Las ranas no cambian al avanzar oleadas y se conservan tras la estación 5
let partidaRanasAvance = conRanasInicio.partida;
let aleatorioRanasAvance = crearAleatorio(117);
for (let i = 0; i < 12; i += 1) {
  partidaRanasAvance = finalizarOleadaCompleta(partidaRanasAvance, aleatorioRanasAvance).partida;
}
assert.equal(partidaRanasAvance.estacion, 5);
assert.equal(partidaRanasAvance.ranas.length, 4);
assert.equal(
  partidaRanasAvance.ranas,
  conRanasInicio.partida.ranas,
  'La lista de ranas se comparte sin modificarse',
);

// aparecerRanas es idempotente para jugadores que ya tienen rana
const segundaRanas = aparecerRanas(conRanasInicio.partida, crearAleatorio(118));
assert.equal(segundaRanas.partida.ranas.length, 4);
assert.deepEqual(segundaRanas.avisos, []);
assert.deepEqual(segundaRanas.partida.ranas, conRanasInicio.partida.ranas);
assert.equal(conRanasInicio.partida.ranas.length, 4, 'No muta la partida original');

console.log('Pruebas del modo juego completadas correctamente.');
