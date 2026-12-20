/**
 * Pruebas de humo del dominio y del almacén.
 * Se ejecutan con Node, sin navegador:
 *
 *   node Script/pruebas/dominio.pruebas.mjs
 *
 * No forman parte del arranque de la aplicación.
 */

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { crearDocumentoMapa, obtenerTerrenoEn } from '../dominio/modelo/mapa.js';
import { borrarCeldas, calcularRelleno, pintarCeldas } from '../dominio/reglas/pintado.js';
import {
  agregarCuadrante,
  calcularCobertura,
  dividirCuadrante,
  generarCuadrantesRejilla,
} from '../dominio/reglas/cuadrantes.js';
import { analizarSpawns } from '../dominio/reglas/spawns.js';
import {
  actualizarNumeroCasillaSpawn,
  esCasillaSpawn,
  marcarCasillasSpawn,
  numeroCuadranteDeCasilla,
  obtenerNumeroCasillaSpawn,
  quitarCasillasSpawn,
  reconciliarNumeracionSpawns,
} from '../dominio/reglas/spawns.js';
import { evaluarMapa } from '../dominio/servicios/validacionMapa.js';
import {
  deserializarDocumento,
  serializarDocumento,
} from '../dominio/servicios/serializacion.js';
import { crearAlmacen, crearEstadoInicial } from '../estado/almacen.js';
import { crearAccionesMapa } from '../estado/acciones/accionesMapa.js';
import { crearAccionesCuadrantes } from '../estado/acciones/accionesCuadrantes.js';

const rutaEjemplo = new URL('../../Recurso/plantillas/ejemplo-16x16.json', import.meta.url);

// Pintado e inmutabilidad
const base = crearDocumentoMapa({ nombre: 'Prueba', ancho: 16, alto: 16 });
assert.equal(base.terrenos.length, 256);
assert.ok(base.terrenos.every((terreno) => terreno === 'tierra'));

const pintado = pintarCeldas(base, [{ x: 1, y: 2 }], 'agua_profunda');
assert.equal(pintado.terrenos[2 * 16 + 1], 'agua_profunda');
assert.equal(base.terrenos[2 * 16 + 1], 'tierra');

assert.equal(calcularRelleno(base, 0, 0, 'vegetacion').length, 256);
assert.equal(evaluarMapa(base).valido, false);

// Cuadrantes, solapes y cobertura
let resultado = agregarCuadrante(base, {
  nombre: 'A',
  numeroSpawn: 40,
  x: 0,
  y: 0,
  ancho: 8,
  alto: 8,
});
assert.equal(resultado.ok, true);

for (const cuadrante of [
  { nombre: 'B', numeroSpawn: 52, x: 8, y: 0, ancho: 8, alto: 8 },
  { nombre: 'C', numeroSpawn: 42, x: 0, y: 8, ancho: 8, alto: 8 },
  { nombre: 'D', numeroSpawn: 48, x: 8, y: 8, ancho: 8, alto: 8 },
]) {
  resultado = agregarCuadrante(resultado.mapa, cuadrante);
  assert.equal(resultado.ok, true);
}

assert.equal(calcularCobertura(resultado.mapa).sinCubrir, 0);
assert.equal(calcularCobertura(resultado.mapa).solapadas, 0);

const solape = agregarCuadrante(resultado.mapa, {
  nombre: 'Solapado',
  x: 0,
  y: 0,
  ancho: 2,
  alto: 2,
});
assert.equal(solape.ok, false);

const division = dividirCuadrante(
  resultado.mapa,
  resultado.mapa.cuadrantes[0].id,
  'vertical',
);
assert.equal(division.ok, true);
assert.equal(division.mapa.cuadrantes.length, 5);
assert.equal(calcularCobertura(division.mapa).sinCubrir, 0);

const rejilla = generarCuadrantesRejilla(base, 2, 4);
assert.equal(rejilla.ok, true);
assert.equal(rejilla.mapa.cuadrantes.length, 8);
assert.equal(calcularCobertura(rejilla.mapa).sinCubrir, 0);

// Plantilla de ejemplo y serialización
const textoEjemplo = await readFile(rutaEjemplo, 'utf8');
const ejemplo = deserializarDocumento(textoEjemplo);
assert.equal(ejemplo.ancho, 16);
assert.equal(ejemplo.alto, 16);
assert.equal(ejemplo.cuadrantes.length, 4);

const evaluacion = evaluarMapa(ejemplo);
assert.equal(evaluacion.valido, true);
assert.equal(evaluacion.cobertura.sinCubrir, 0);
assert.equal(evaluacion.cobertura.solapadas, 0);
assert.equal(evaluacion.spawns.total, 8);
assert.deepEqual(
  [...evaluacion.spawns.grupos.entries()].sort((a, b) => a[0] - b[0]),
  [
    [40, 2],
    [42, 2],
    [48, 2],
    [52, 2],
  ],
);

const analisis = analizarSpawns(ejemplo);
assert.equal(analisis.fueraDeCuadrante, 0);
assert.equal(analisis.sinNumero, 0);

const serializado = serializarDocumento(ejemplo);
const recuperado = deserializarDocumento(serializado);
assert.deepEqual(recuperado.terrenos, ejemplo.terrenos);
assert.deepEqual(recuperado.cuadrantes, ejemplo.cuadrantes);

// Historial del almacén
const almacen = crearAlmacen(crearEstadoInicial());
const accionesMapa = crearAccionesMapa(almacen);
const accionesCuadrantes = crearAccionesCuadrantes(almacen);

accionesMapa.crear({ nombre: 'Store', ancho: 4, alto: 4 });
assert.equal(accionesMapa.pintar([{ x: 0, y: 0 }], 'agua_profunda'), true);
assert.equal(almacen.obtenerEstado().mapa.terrenos[0], 'agua_profunda');
assert.equal(almacen.deshacer(), true);
assert.equal(almacen.obtenerEstado().mapa.terrenos[0], 'tierra');
assert.equal(almacen.rehacer(), true);
assert.equal(almacen.obtenerEstado().mapa.terrenos[0], 'agua_profunda');

const cuadrante = accionesCuadrantes.dibujar({ x: 0, y: 0, ancho: 4, alto: 4 });
assert.equal(cuadrante.ok, true);
assert.equal(
  accionesCuadrantes.actualizar(cuadrante.cuadrante.id, { numeroSpawn: 77 }).ok,
  true,
);
assert.equal(
  accionesCuadrantes.actualizar(cuadrante.cuadrante.id, { ancho: 5 }).ok,
  false,
);

// Numeración de casillas de spawn (capa superpuesta sobre el terreno)
const mapaSpawn = crearDocumentoMapa({ nombre: 'Spawn', ancho: 8, alto: 8 });
const conCuadranteSpawn = agregarCuadrante(mapaSpawn, {
  nombre: 'A',
  numeroSpawn: 1,
  x: 0,
  y: 0,
  ancho: 8,
  alto: 8,
});
assert.equal(conCuadranteSpawn.ok, true);
const mapaSpawn0 = conCuadranteSpawn.mapa;

const spawn1 = marcarCasillasSpawn(mapaSpawn0, [{ x: 1, y: 1 }]);
assert.equal(obtenerNumeroCasillaSpawn(spawn1, 1, 1), 1);
assert.equal(esCasillaSpawn(spawn1, 1, 1), true);
assert.equal(obtenerTerrenoEn(spawn1, 1, 1), 'tierra'); // el suelo se conserva

const spawn2 = marcarCasillasSpawn(spawn1, [{ x: 2, y: 1 }]);
assert.equal(obtenerNumeroCasillaSpawn(spawn2, 2, 1), 2);

const spawn3 = marcarCasillasSpawn(spawn2, [{ x: 3, y: 1 }]);
assert.equal(obtenerNumeroCasillaSpawn(spawn3, 3, 1), 3);

// Marcar spawn encima de agua no cambia el suelo.
const conAgua = pintarCeldas(mapaSpawn0, [{ x: 1, y: 1 }], 'agua_poco_profunda');
const spawnSobreAgua = marcarCasillasSpawn(conAgua, [{ x: 1, y: 1 }]);
assert.equal(obtenerTerrenoEn(spawnSobreAgua, 1, 1), 'agua_poco_profunda');
assert.equal(obtenerNumeroCasillaSpawn(spawnSobreAgua, 1, 1), 1);

// Pintar un terreno encima de un spawn conserva el marcador.
const terrenoSobreSpawn = pintarCeldas(spawn1, [{ x: 1, y: 1 }], 'vegetacion');
assert.equal(obtenerTerrenoEn(terrenoSobreSpawn, 1, 1), 'vegetacion');
assert.equal(esCasillaSpawn(terrenoSobreSpawn, 1, 1), true);
assert.equal(obtenerNumeroCasillaSpawn(terrenoSobreSpawn, 1, 1), 1);

// Quitar y volver a marcar no reutiliza el hueco.
const spawn4 = quitarCasillasSpawn(spawn3, [{ x: 2, y: 1 }]);
assert.equal(obtenerNumeroCasillaSpawn(spawn4, 2, 1), null);
assert.equal(obtenerTerrenoEn(spawn4, 2, 1), 'tierra');

const spawn5 = marcarCasillasSpawn(spawn4, [{ x: 2, y: 1 }]);
assert.equal(obtenerNumeroCasillaSpawn(spawn5, 2, 1), 4);

// El borrador quita primero el spawn y conserva el terreno.
const borradoSpawn = borrarCeldas(spawn1, [{ x: 1, y: 1 }], 'tierra');
assert.equal(esCasillaSpawn(borradoSpawn, 1, 1), false);
assert.equal(obtenerTerrenoEn(borradoSpawn, 1, 1), 'tierra');

// Otro cuadrante reinicia en 1.
const mapaDoble = crearDocumentoMapa({ nombre: 'Doble', ancho: 8, alto: 4 });
const doble1 = agregarCuadrante(mapaDoble, { nombre: 'Izq', numeroSpawn: 10, x: 0, y: 0, ancho: 4, alto: 4 });
const doble2 = agregarCuadrante(doble1.mapa, { nombre: 'Der', numeroSpawn: 20, x: 4, y: 0, ancho: 4, alto: 4 });
assert.equal(doble2.ok, true);

const doblePintado = marcarCasillasSpawn(doble2.mapa, [{ x: 1, y: 1 }, { x: 5, y: 1 }]);
assert.equal(obtenerNumeroCasillaSpawn(doblePintado, 1, 1), 1);
assert.equal(obtenerNumeroCasillaSpawn(doblePintado, 5, 1), 1);
assert.equal(numeroCuadranteDeCasilla(doblePintado, 1, 1), 1);
assert.equal(numeroCuadranteDeCasilla(doblePintado, 5, 1), 2);

// Spawn pendiente fuera de cuadrante: se numera al reconciliar con un cuadrante.
const mapaPendiente = crearDocumentoMapa({ nombre: 'Pend', ancho: 4, alto: 4 });
const pendiente1 = marcarCasillasSpawn(mapaPendiente, [{ x: 1, y: 1 }]);
assert.equal(obtenerNumeroCasillaSpawn(pendiente1, 1, 1), null);
assert.equal(esCasillaSpawn(pendiente1, 1, 1), true);

const pendiente2 = agregarCuadrante(pendiente1, { nombre: 'A', numeroSpawn: 5, x: 0, y: 0, ancho: 4, alto: 4 });
assert.equal(pendiente2.ok, true);

const pendiente3 = reconciliarNumeracionSpawns(pendiente2.mapa);
assert.equal(obtenerNumeroCasillaSpawn(pendiente3, 1, 1), 1);

// Edición manual: rango y duplicados.
const editado = actualizarNumeroCasillaSpawn(spawn3, 3, 1, 77);
assert.equal(editado.ok, true);
assert.equal(obtenerNumeroCasillaSpawn(editado.mapa, 3, 1), 77);
assert.equal(actualizarNumeroCasillaSpawn(spawn3, 3, 1, 0).ok, false);
assert.equal(actualizarNumeroCasillaSpawn(spawn3, 3, 1, 1000).ok, false);
assert.equal(actualizarNumeroCasillaSpawn(spawn3, 3, 1, 2).ok, false);
assert.equal(actualizarNumeroCasillaSpawn(spawn3, 0, 0, 5).ok, false);

// Serialización conserva los números y la capa de spawn.
const serialSpawn = serializarDocumento(spawn3);
const recuperadoSpawn = deserializarDocumento(serialSpawn);
assert.deepEqual(recuperadoSpawn.numerosCasillaSpawn, spawn3.numerosCasillaSpawn);
assert.deepEqual(recuperadoSpawn.casillasSpawn, spawn3.casillasSpawn);

// Migración desde el esquema 2: el spawn deja de ser terreno y pasa a capa.
const migrado = deserializarDocumento(JSON.stringify({
  esquema: 2,
  id: 'antiguo',
  nombre: 'Antiguo',
  ancho: 2,
  alto: 1,
  terrenoBase: 'agua_poco_profunda',
  terrenos: ['spawn_ciguena', 'tierra'],
  numerosCasillaSpawn: [7, null],
  cuadrantes: [{ id: 'c1', nombre: 'A', numeroSpawn: 3, color: '#e07a2f', x: 0, y: 0, ancho: 2, alto: 1 }],
  fondo: null,
}));
assert.equal(migrado.terrenos[0], 'agua_poco_profunda');
assert.equal(migrado.casillasSpawn[0], true);
assert.equal(migrado.casillasSpawn[1], false);
assert.equal(migrado.numerosCasillaSpawn[0], 7);
assert.equal(migrado.numerosCasillaSpawn[1], null);

// Esquema 1 sin el campo se carga con nulls.
const viejo = deserializarDocumento(JSON.stringify({
  esquema: 1,
  id: 'viejo',
  nombre: 'Viejo',
  ancho: 2,
  alto: 2,
  terrenoBase: 'tierra',
  terrenos: ['tierra', 'tierra', 'tierra', 'tierra'],
  cuadrantes: [],
  fondo: null,
}));
assert.equal(viejo.numerosCasillaSpawn.length, 4);
assert.ok(viejo.numerosCasillaSpawn.every((numero) => numero === null));

// El ejemplo actualizado trae identificadores correctos y sin pendientes.
assert.equal(obtenerNumeroCasillaSpawn(ejemplo, 1, 1), 1);
assert.equal(obtenerNumeroCasillaSpawn(ejemplo, 2, 1), 2);
assert.equal(numeroCuadranteDeCasilla(ejemplo, 1, 1), 1);
assert.equal(numeroCuadranteDeCasilla(ejemplo, 9, 1), 2);
assert.equal(numeroCuadranteDeCasilla(ejemplo, 1, 10), 3);
assert.equal(numeroCuadranteDeCasilla(ejemplo, 9, 10), 4);
assert.equal(analizarSpawns(ejemplo).sinNumeroCasilla, 0);
assert.equal(analizarSpawns(ejemplo).duplicadasCasilla, 0);

console.log('Pruebas de dominio y estado completadas correctamente.');
