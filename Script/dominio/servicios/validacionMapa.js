/**
 * Evaluación de plantillas: cobertura de cuadrantes, spawns y avisos.
 */

import { calcularCobertura } from '../reglas/cuadrantes.js';
import { analizarSpawns } from '../reglas/spawns.js';

/**
 * @typedef {Object} EvaluacionMapa
 * @property {boolean} valido
 * @property {string[]} errores
 * @property {string[]} advertencias
 * @property {{conteo:Uint8Array, sinCubrir:number, solapadas:number, total:number}} cobertura
 * @property {{total:number, fueraDeCuadrante:number, sinNumero:number, sinNumeroCasilla:number, duplicadasCasilla:number, grupos:Map<number, number>}} spawns
 */

/**
 * Evalúa si una plantilla está lista para exportar y qué avisos mostrar.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {EvaluacionMapa}
 */
export function evaluarMapa(mapa) {
  const cobertura = calcularCobertura(mapa);
  const spawns = analizarSpawns(mapa);
  const errores = [];
  const advertencias = [];

  if (mapa.cuadrantes.length === 0) {
    errores.push('El mapa todavía no tiene cuadrantes.');
  } else {
    if (cobertura.solapadas > 0) {
      errores.push(
        `${cobertura.solapadas} ${cobertura.solapadas === 1 ? 'casilla está solapada' : 'casillas están solapadas'} entre cuadrantes.`,
      );
    }

    if (cobertura.sinCubrir > 0) {
      errores.push(
        `${cobertura.sinCubrir} ${cobertura.sinCubrir === 1 ? 'casilla no tiene' : 'casillas no tienen'} cuadrante asignado.`,
      );
    }
  }

  if (spawns.fueraDeCuadrante > 0) {
    errores.push(
      `${spawns.fueraDeCuadrante} ${spawns.fueraDeCuadrante === 1 ? 'casilla de spawn está' : 'casillas de spawn están'} fuera de cualquier cuadrante.`,
    );
  }

  if (spawns.sinNumero > 0) {
    advertencias.push(
      `${spawns.sinNumero} ${spawns.sinNumero === 1 ? 'casilla de spawn pertenece' : 'casillas de spawn pertenecen'} a un cuadrante sin número de grupo.`,
    );
  }

  if (spawns.sinNumeroCasilla > 0) {
    advertencias.push(
      `${spawns.sinNumeroCasilla} ${spawns.sinNumeroCasilla === 1 ? 'casilla de spawn no tiene' : 'casillas de spawn no tienen'} número de casilla dentro de su cuadrante.`,
    );
  }

  if (spawns.duplicadasCasilla > 0) {
    advertencias.push(
      `Hay ${spawns.duplicadasCasilla} ${spawns.duplicadasCasilla === 1 ? 'casilla de spawn con un número de casilla repetido' : 'casillas de spawn con números de casilla repetidos'} dentro de un mismo cuadrante.`,
    );
  }

  if (spawns.total === 0) {
    advertencias.push('La plantilla no contiene casillas de spawn de cigüeña.');
  }

  return {
    valido: errores.length === 0,
    errores,
    advertencias,
    cobertura,
    spawns,
  };
}

/**
 * Comprueba de forma rápida si una plantilla es exportable.
 * @param {import('../modelo/mapa.js').DocumentoMapa} mapa
 * @returns {boolean}
 */
export function mapaEsExportable(mapa) {
  return evaluarMapa(mapa).valido;
}
