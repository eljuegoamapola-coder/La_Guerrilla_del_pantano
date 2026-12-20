/**
 * Acciones sobre la numeración de casillas de spawn.
 */

import {
  actualizarNumeroCasillaSpawn,
  reconciliarNumeracionSpawns,
} from '../../dominio/reglas/spawns.js';

/**
 * @param {ReturnType<import('../almacen.js').crearAlmacen>} almacen
 */
export function crearAccionesSpawns(almacen) {
  return {
    /**
     * Cambia manualmente el número de casilla de spawn.
     * @param {number} x
     * @param {number} y
     * @param {number} numero
     * @returns {{ok:true, numero:number}|{ok:false, error:string}}
     */
    actualizarNumeroCasilla(x, y, numero) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa) {
        return { ok: false, error: 'Primero crea un mapa.' };
      }

      const resultado = actualizarNumeroCasillaSpawn(estado.mapa, x, y, numero);

      if (!resultado.ok) {
        return { ok: false, error: resultado.error };
      }

      almacen.actualizarMapa(() => resultado.mapa, { registrar: true });
      return { ok: true, numero: resultado.numero };
    },

    /**
     * Numera las casillas de spawn pendientes (sin número) que estén dentro de
     * un cuadrante. No crea entrada de historial: es una operación de migración.
     * @returns {boolean}
     */
    numerarPendientes() {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa) {
        return false;
      }

      return almacen.actualizarMapa(
        (mapa) => reconciliarNumeracionSpawns(mapa),
        { registrar: false },
      );
    },
  };
}
