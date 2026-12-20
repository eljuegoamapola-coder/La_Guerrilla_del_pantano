/**
 * Carga la imagen de calco del documento en el renderizador.
 */

import { cargarImagen } from '../infraestructura/imagenes.js';

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../interfaz/lienzo/renderizador.js').crearRenderizador>} opciones.renderizador
 * @param {ReturnType<import('../interfaz/componentes/notificaciones.js').crearNotificaciones>} opciones.notificaciones
 */
export function crearSincronizacionFondo({ renderizador, notificaciones }) {
  let tokenActual = Symbol('inicial');

  return {
    /**
     * @param {import('../dominio/modelo/mapa.js').DocumentoMapa|null} mapa
     */
    sincronizar(mapa) {
      const dataUrl = mapa?.fondo?.imagen ?? null;
      const token = dataUrl
        ? `${dataUrl.length}:${dataUrl.slice(0, 48)}:${dataUrl.slice(-48)}`
        : null;

      if (token === tokenActual) {
        return;
      }

      tokenActual = token;

      if (!dataUrl) {
        renderizador.establecerImagenFondo(null);
        return;
      }

      renderizador.establecerImagenFondo(null);
      const tokenSolicitado = token;

      cargarImagen(dataUrl)
        .then((imagen) => {
          if (tokenActual === tokenSolicitado) {
            renderizador.establecerImagenFondo(imagen);
          }
        })
        .catch(() => {
          if (tokenActual === tokenSolicitado) {
            renderizador.establecerImagenFondo(null);
            notificaciones.error('No se pudo mostrar la imagen de fondo guardada.');
          }
        });
    },
  };
}
