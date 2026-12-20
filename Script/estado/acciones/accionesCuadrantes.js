/**
 * Acciones sobre cuadrantes y sus números de grupo de spawn.
 */

import { sugerirIdentidadCuadrante } from '../../dominio/modelo/cuadrante.js';
import { reconciliarNumeracionSpawns } from '../../dominio/reglas/spawns.js';
import {
  actualizarCuadrante,
  agregarCuadrante,
  dividirCuadrante,
  eliminarCuadrante,
  generarCuadrantesRejilla,
} from '../../dominio/reglas/cuadrantes.js';

/**
 * @param {ReturnType<import('../almacen.js').crearAlmacen>} almacen
 */
export function crearAccionesCuadrantes(almacen) {
  /**
   * @param {string} idCuadrante
   */
  function seleccionar(idCuadrante) {
    almacen.actualizarEditor({ cuadranteSeleccionado: idCuadrante });
  }

  return {
    /**
     * Dibuja un cuadrante nuevo con el rectángulo indicado.
     * @param {{x:number,y:number,ancho:number,alto:number}} rectangulo
     * @returns {{ok:true, cuadrante:import('../../dominio/modelo/cuadrante.js').Cuadrante}|{ok:false, error:string}}
     */
    dibujar(rectangulo) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa) {
        return { ok: false, error: 'Primero crea un mapa.' };
      }

      const identidad = sugerirIdentidadCuadrante(estado.mapa.cuadrantes);
      const resultado = agregarCuadrante(estado.mapa, {
        ...rectangulo,
        ...identidad,
        numeroSpawn: null,
      });

      if (!resultado.ok) {
        return { ok: false, error: resultado.error };
      }

      almacen.actualizarMapa(
        () => reconciliarNumeracionSpawns(resultado.mapa),
        { registrar: true },
      );
      seleccionar(resultado.cuadrante.id);
      return { ok: true, cuadrante: resultado.cuadrante };
    },

    /**
     * @param {string} idCuadrante
     * @param {Partial<import('../../dominio/modelo/cuadrante.js').Cuadrante>} cambios
     * @returns {{ok:true, cuadrante:import('../../dominio/modelo/cuadrante.js').Cuadrante}|{ok:false, error:string}}
     */
    actualizar(idCuadrante, cambios) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa) {
        return { ok: false, error: 'Primero crea un mapa.' };
      }

      const resultado = actualizarCuadrante(estado.mapa, idCuadrante, cambios);

      if (!resultado.ok) {
        return { ok: false, error: resultado.error };
      }

      const CLAVES_GEOMETRIA = ['x', 'y', 'ancho', 'alto'];
      const cambiaGeometria = CLAVES_GEOMETRIA.some((clave) => clave in cambios);

      almacen.actualizarMapa(
        () => (cambiaGeometria ? reconciliarNumeracionSpawns(resultado.mapa) : resultado.mapa),
        { registrar: true },
      );
      return { ok: true, cuadrante: resultado.cuadrante };
    },

    /**
     * @param {string} idCuadrante
     * @returns {boolean}
     */
    eliminar(idCuadrante) {
      if (!almacen.obtenerEstado().mapa) {
        return false;
      }

      // El almacén limpia la selección automáticamente si el cuadrante
      // seleccionado deja de existir.
      return almacen.actualizarMapa(
        (mapa) => reconciliarNumeracionSpawns(eliminarCuadrante(mapa, idCuadrante)),
        { registrar: true },
      );
    },

    /**
     * @param {string} idCuadrante
     * @param {'horizontal'|'vertical'} orientacion
     * @returns {{ok:true, cuadrante:import('../../dominio/modelo/cuadrante.js').Cuadrante}|{ok:false, error:string}}
     */
    dividir(idCuadrante, orientacion) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa) {
        return { ok: false, error: 'Primero crea un mapa.' };
      }

      const resultado = dividirCuadrante(estado.mapa, idCuadrante, orientacion);

      if (!resultado.ok) {
        return { ok: false, error: resultado.error };
      }

      almacen.actualizarMapa(
        () => reconciliarNumeracionSpawns(resultado.mapa),
        { registrar: true },
      );
      seleccionar(resultado.cuadrante.id);
      return { ok: true, cuadrante: resultado.cuadrante };
    },

    /**
     * Sustituye todos los cuadrantes por una rejilla completa.
     * @param {number} filas
     * @param {number} columnas
     * @returns {{ok:true}|{ok:false, error:string}}
     */
    generarRejilla(filas, columnas) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa) {
        return { ok: false, error: 'Primero crea un mapa.' };
      }

      const resultado = generarCuadrantesRejilla(estado.mapa, filas, columnas);

      if (!resultado.ok) {
        return { ok: false, error: resultado.error };
      }

      almacen.actualizarMapa(
        () => reconciliarNumeracionSpawns(resultado.mapa),
        { registrar: true },
      );
      almacen.actualizarEditor({ cuadranteSeleccionado: null, casillaSeleccionada: null });
      return { ok: true };
    },

    seleccionar,
  };
}
