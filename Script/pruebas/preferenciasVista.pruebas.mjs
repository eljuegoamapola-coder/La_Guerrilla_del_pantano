/**
 * Pruebas de las preferencias de vista del modo juego: normalización de
 * colores, intensidad del fondo y descarte de valores no válidos.
 * Se ejecutan con Node, sin navegador:
 *
 *   node Script/pruebas/preferenciasVista.pruebas.mjs
 */

import assert from 'node:assert/strict';
import { ELEMENTOS_MAPA, IDS_ELEMENTO_MAPA } from '../dominio/constantes/elementosMapa.js';
import { IDS_TERRENO, TERRENOS } from '../dominio/constantes/terrenos.js';
import {
  crearPreferenciasVistaIniciales,
  normalizarColorHex,
  normalizarIntensidadFondo,
  normalizarPreferenciasVista,
} from '../dominio/reglas/preferenciasVista.js';

// Preferencias iniciales sin personalizar
const iniciales = crearPreferenciasVistaIniciales();
assert.deepEqual(iniciales, {
  fondoVisible: null,
  fondoIntensidad: null,
  coloresTerreno: {},
  elementosVisibles: {},
});
assert.notEqual(crearPreferenciasVistaIniciales(), iniciales);
assert.notEqual(crearPreferenciasVistaIniciales().coloresTerreno, iniciales.coloresTerreno);
assert.notEqual(
  crearPreferenciasVistaIniciales().elementosVisibles,
  iniciales.elementosVisibles,
);

// Colores hexadecimales
assert.equal(normalizarColorHex('#abc'), '#aabbcc');
assert.equal(normalizarColorHex('#A1B2C3'), '#a1b2c3');
assert.equal(normalizarColorHex('  #0f0  '), '#00ff00');
assert.equal(normalizarColorHex('#12345'), null);
assert.equal(normalizarColorHex('rojo'), null);
assert.equal(normalizarColorHex('123456'), null);
assert.equal(normalizarColorHex(null), null);
assert.equal(normalizarColorHex(123), null);

// Intensidad del fondo
assert.equal(normalizarIntensidadFondo(0), 0);
assert.equal(normalizarIntensidadFondo(0.5), 0.5);
assert.equal(normalizarIntensidadFondo(1), 1);
assert.equal(normalizarIntensidadFondo(-0.4), 0);
assert.equal(normalizarIntensidadFondo(1.4), 1);
assert.equal(normalizarIntensidadFondo(Number.NaN), null);
assert.equal(normalizarIntensidadFondo('0.5'), null);
assert.equal(normalizarIntensidadFondo(null), null);

// Normalización de un objeto completo
const entrada = {
  fondoVisible: false,
  fondoIntensidad: 0.35,
  coloresTerreno: {
    agua_profunda: '#123',
    tierra: '#ABCDEF',
    desconocido: '#ff0000',
    spawn_ciguena: '#ffffff',
    agua_poco_profunda: 'no-es-color',
  },
  elementosVisibles: {
    cuadricula: false,
    sectores: true,
    ciguenas: 'no',
    desconocido: false,
    ranas: false,
  },
  otroCampo: 'ignorado',
};

const normalizadas = normalizarPreferenciasVista(entrada);
assert.deepEqual(normalizadas, {
  fondoVisible: false,
  fondoIntensidad: 0.35,
  coloresTerreno: {
    agua_profunda: '#112233',
    tierra: '#abcdef',
  },
  elementosVisibles: {
    cuadricula: false,
    ranas: false,
  },
});
assert.equal(normalizadas.coloresTerreno.agua_poco_profunda, undefined);
assert.equal(normalizadas.coloresTerreno.desconocido, undefined);
assert.equal(normalizadas.coloresTerreno.spawn_ciguena, undefined);
assert.equal(normalizadas.elementosVisibles.sectores, undefined);
assert.equal(normalizadas.elementosVisibles.desconocido, undefined);
assert.equal(normalizadas.otroCampo, undefined);
assert.equal(entrada.coloresTerreno.agua_profunda, '#123');
assert.notEqual(normalizadas.coloresTerreno, entrada.coloresTerreno);
assert.equal(entrada.elementosVisibles.ranas, false);
assert.notEqual(normalizadas.elementosVisibles, entrada.elementosVisibles);
assert.equal(ELEMENTOS_MAPA.length, IDS_ELEMENTO_MAPA.length);

// Solo se aceptan los IDs del catálogo de terrenos
const coloresTodos = Object.fromEntries(
  IDS_TERRENO.map((id) => [id, '#010203']),
);
const conTodos = normalizarPreferenciasVista({ coloresTerreno: coloresTodos });
assert.deepEqual(Object.keys(conTodos.coloresTerreno).sort(), [...IDS_TERRENO].sort());
assert.equal(TERRENOS.length, IDS_TERRENO.length);

// Valores no válidos se descartan
assert.deepEqual(normalizarPreferenciasVista(null), iniciales);
assert.deepEqual(normalizarPreferenciasVista(undefined), iniciales);
assert.deepEqual(normalizarPreferenciasVista([]), iniciales);
assert.deepEqual(normalizarPreferenciasVista('texto'), iniciales);
assert.deepEqual(normalizarPreferenciasVista({ fondoVisible: 'sí', fondoIntensidad: '0.5' }), {
  fondoVisible: null,
  fondoIntensidad: null,
  coloresTerreno: {},
  elementosVisibles: {},
});
assert.deepEqual(
  normalizarPreferenciasVista({
    fondoVisible: true,
    fondoIntensidad: 2,
    coloresTerreno: ['#ffffff'],
    elementosVisibles: ['cuadricula'],
  }),
  {
    fondoVisible: true,
    fondoIntensidad: 1,
    coloresTerreno: {},
    elementosVisibles: {},
  },
);

console.log('Pruebas de preferencias de vista completadas correctamente.');
