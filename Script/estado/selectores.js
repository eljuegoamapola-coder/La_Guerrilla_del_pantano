/**
 * Selectores derivados del estado. No mutan nada.
 */

import { obtenerTerreno } from '../dominio/constantes/terrenos.js';
import { obtenerTerrenoEn } from '../dominio/modelo/mapa.js';
import { obtenerCuadranteDeCasilla } from '../dominio/reglas/cuadrantes.js';
import {
  esCasillaSpawn,
  numeroCuadranteDeCasilla,
  obtenerNumeroCasillaSpawn,
} from '../dominio/reglas/spawns.js';

/**
 * @param {import('./almacen.js').EstadoAplicacion} estado
 * @returns {import('../dominio/modelo/cuadrante.js').Cuadrante|null}
 */
export function obtenerCuadranteSeleccionado(estado) {
  if (!estado.mapa || !estado.cuadranteSeleccionado) {
    return null;
  }

  return (
    estado.mapa.cuadrantes.find(
      (cuadrante) => cuadrante.id === estado.cuadranteSeleccionado,
    ) ?? null
  );
}

/**
 * Obtiene la información de una casilla para la barra de estado.
 * @param {import('./almacen.js').EstadoAplicacion} estado
 * @param {number} x
 * @param {number} y
 * @returns {{x:number,y:number,terreno:import('../dominio/constantes/terrenos.js').IdTerreno|null,esSpawn:boolean,cuadrante:import('../dominio/modelo/cuadrante.js').Cuadrante|null,numeroCuadrante:number|null,numeroCasillaSpawn:number|null,grupoSpawn:number|null}|null}
 */
export function obtenerInfoCasilla(estado, x, y) {
  const mapa = estado.mapa;

  if (!mapa || x < 0 || y < 0 || x >= mapa.ancho || y >= mapa.alto) {
    return null;
  }

  const idTerreno = obtenerTerrenoEn(mapa, x, y);
  const terreno = obtenerTerreno(idTerreno) ?? null;
  const cuadrante = obtenerCuadranteDeCasilla(mapa, x, y) ?? null;
  const numeroCuadrante = numeroCuadranteDeCasilla(mapa, x, y);
  const numeroCasillaSpawn = obtenerNumeroCasillaSpawn(mapa, x, y);
  const grupoSpawn = cuadrante?.numeroSpawn ?? null;

  return {
    x,
    y,
    terreno,
    esSpawn: esCasillaSpawn(mapa, x, y),
    cuadrante,
    numeroCuadrante,
    numeroCasillaSpawn,
    grupoSpawn,
  };
}

/**
 * Comprueba si se puede deshacer o rehacer.
 * @param {import('./almacen.js').EstadoAplicacion} estado
 */
export function obtenerDisponibilidadHistorial(estado) {
  return {
    deshacer: estado.historial.pasado.length > 0,
    rehacer: estado.historial.futuro.length > 0,
  };
}
