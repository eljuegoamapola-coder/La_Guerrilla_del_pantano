/**
 * Acciones sobre el estado de edición (herramientas, selección y capas).
 */

import { HERRAMIENTAS_POR_ID } from '../../dominio/constantes/limites.js';
import { esElementoPintadoValido } from '../../dominio/constantes/terrenos.js';
import { obtenerCuadranteDeCasilla } from '../../dominio/reglas/cuadrantes.js';

/**
 * @param {ReturnType<import('../almacen.js').crearAlmacen>} almacen
 */
export function crearAccionesEditor(almacen) {
  return {
    /**
     * @param {string} idHerramienta
     */
    seleccionarHerramienta(idHerramienta) {
      if (!HERRAMIENTAS_POR_ID[idHerramienta]) {
        return false;
      }

      almacen.actualizarEditor({ herramienta: idHerramienta });
      return true;
    },

    /**
     * @param {string} idElemento
     */
    seleccionarElemento(idElemento) {
      if (!esElementoPintadoValido(idElemento)) {
        return false;
      }

      const herramientaActual = almacen.obtenerEstado().herramienta;
      const herramientasDePintado = ['pincel', 'cubo', 'rectangulo'];
      const cambios = { elementoSeleccionado: idElemento };

      // Elegir un elemento en la paleta implica volver a pintar si el usuario
      // estaba dibujando cuadrantes, moviendo el fondo o usando el gotero.
      if (!herramientasDePintado.includes(herramientaActual)) {
        cambios.herramienta = 'pincel';
      }

      almacen.actualizarEditor(cambios);
      return true;
    },

    /**
     * @param {string|null} idCuadrante
     */
    seleccionarCuadrante(idCuadrante) {
      almacen.actualizarEditor({
        cuadranteSeleccionado: idCuadrante,
        casillaSeleccionada: null,
      });
    },

    /**
     * @param {{x:number,y:number}|null} casilla
     */
    seleccionarCasilla(casilla) {
      const estado = almacen.obtenerEstado();
      const mapa = estado.mapa;

      if (
        !mapa ||
        !casilla ||
        !Number.isInteger(casilla.x) ||
        !Number.isInteger(casilla.y) ||
        casilla.x < 0 ||
        casilla.y < 0 ||
        casilla.x >= mapa.ancho ||
        casilla.y >= mapa.alto
      ) {
        return false;
      }

      const cuadrante = obtenerCuadranteDeCasilla(mapa, casilla.x, casilla.y);

      almacen.actualizarEditor({
        casillaSeleccionada: { x: casilla.x, y: casilla.y },
        cuadranteSeleccionado: cuadrante?.id ?? null,
      });

      return true;
    },

    /**
     * Limpia la selección de casilla y de cuadrante.
     */
    limpiarSeleccion() {
      almacen.actualizarEditor({
        cuadranteSeleccionado: null,
        casillaSeleccionada: null,
      });
    },

    /**
     * @param {boolean} visible
     */
    alternarCuadricula(visible) {
      almacen.actualizarEditor({ mostrarCuadricula: Boolean(visible) });
    },

    /**
     * @param {boolean} visible
     */
    alternarCobertura(visible) {
      almacen.actualizarEditor({ mostrarCobertura: Boolean(visible) });
    },
  };
}
