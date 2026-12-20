/**
 * Flujos de carga de la imagen de calco.
 */

import {
  prepararImagenDesdeArchivo,
  prepararImagenDesdeUrl,
} from '../infraestructura/imagenes.js';

const RUTA_TABLERO = './Recurso/imagenes/Base_completa.webp';

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../estado/acciones/accionesFondo.js').crearAccionesFondo>} opciones.accionesFondo
 * @param {ReturnType<import('../interfaz/componentes/notificaciones.js').crearNotificaciones>} opciones.notificaciones
 */
export function crearFlujosFondo({ accionesFondo, notificaciones }) {
  async function cargarFondoDesdeArchivo(archivo) {
    try {
      notificaciones.info('Preparando la imagen de fondo…');
      const datos = await prepararImagenDesdeArchivo(archivo);
      accionesFondo.cargarImagen(datos);
      notificaciones.exito('Imagen de fondo lista.');
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  async function usarTableroEscaneado() {
    try {
      notificaciones.info('Preparando el tablero escaneado…');
      const datos = await prepararImagenDesdeUrl(RUTA_TABLERO, 'Base_completa.webp');
      accionesFondo.cargarImagen(datos);
      notificaciones.exito('Tablero escaneado colocado como fondo de calco.');
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  return { cargarFondoDesdeArchivo, usarTableroEscaneado };
}
