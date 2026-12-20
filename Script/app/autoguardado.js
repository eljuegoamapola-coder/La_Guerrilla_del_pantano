/**
 * Servicio de autoguardado de la sesión.
 */

import { guardarSesion } from '../infraestructura/almacenamientoLocal.js';

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../estado/almacen.js').crearAlmacen>} opciones.almacen
 * @param {ReturnType<import('../interfaz/componentes/notificaciones.js').crearNotificaciones>} opciones.notificaciones
 */
export function crearAutoguardado({ almacen, notificaciones }) {
  let temporizador = null;
  let errorMostrado = false;

  function marcarPendiente() {
    almacen.actualizarEditor({ guardado: 'pendiente' });
  }

  function guardar(mapa) {
    try {
      guardarSesion(mapa);
      errorMostrado = false;
      almacen.marcarGuardado();
      return true;
    } catch (error) {
      if (!errorMostrado) {
        errorMostrado = true;
        notificaciones.error(error.message);
      }

      if (almacen.obtenerEstado().guardado !== 'pendiente') {
        marcarPendiente();
      }

      return false;
    }
  }

  return {
    /**
     * Programa un autoguardado con retardo tras los cambios.
     * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} mapa
     */
    programar(mapa) {
      if (!mapa) {
        return;
      }

      if (temporizador) {
        clearTimeout(temporizador);
      }

      temporizador = setTimeout(() => {
        temporizador = null;
        guardar(mapa);
      }, 700);
    },

    /**
     * Guarda en el acto, por ejemplo al crear, abrir o importar un mapa.
     */
    persistirDocumentoActual() {
      const mapa = almacen.obtenerEstado().mapa;

      if (mapa) {
        guardar(mapa);
      }
    },

    /**
     * Guarda la sesión al cerrar o ocultar la pestaña.
     */
    guardarAlSalir() {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa || estado.guardado !== 'pendiente') {
        return;
      }

      try {
        guardarSesion(estado.mapa);
      } catch {
        // No hay tiempo para mostrar errores durante el cierre.
      }
    },

    destruir() {
      if (temporizador) {
        clearTimeout(temporizador);
        temporizador = null;
      }
    },
  };
}
