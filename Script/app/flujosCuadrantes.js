/**
 * Flujos de cuadrantes: generación de rejilla y eliminación confirmada.
 */

import { dialogoConfirmar, dialogoGenerarCuadrantes } from '../interfaz/componentes/dialogos.js';

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../estado/almacen.js').crearAlmacen>} opciones.almacen
 * @param {ReturnType<import('../estado/acciones/accionesCuadrantes.js').crearAccionesCuadrantes>} opciones.accionesCuadrantes
 * @param {ReturnType<import('../interfaz/componentes/notificaciones.js').crearNotificaciones>} opciones.notificaciones
 */
export function crearFlujosCuadrantes({ almacen, accionesCuadrantes, notificaciones }) {
  async function generarRejillaCuadrantes() {
    const mapa = almacen.obtenerEstado().mapa;

    if (!mapa) {
      return;
    }

    const opciones = await dialogoGenerarCuadrantes(mapa.ancho, mapa.alto);

    if (!opciones) {
      return;
    }

    const resultado = accionesCuadrantes.generarRejilla(opciones.filas, opciones.columnas);

    if (!resultado.ok) {
      notificaciones.error(resultado.error);
      return;
    }

    notificaciones.exito('Rejilla de cuadrantes generada. Ajusta los números de spawn.');
  }

  async function eliminarCuadrante(id) {
    const confirmado = await dialogoConfirmar(
      'Eliminar cuadrante',
      'El terreno de sus casillas se conserva, pero quedarán sin cuadrante hasta que dibujes otro encima.',
      { textoAceptar: 'Eliminar', peligro: true },
    );

    if (confirmado) {
      accionesCuadrantes.eliminar(id);
    }
  }

  return { generarRejillaCuadrantes, eliminarCuadrante };
}
