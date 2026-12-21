/**
 * Carga la imagen de la vegetación y su recorte automático de márgenes
 * transparentes, y la entrega al renderizador del modo juego.
 */

import { calcularRecorteTransparente, cargarImagen } from '../infraestructura/imagenes.js';

export const RUTA_IMAGEN_VEGETACION = './Recurso/imagenes/Mapa/vegetacion.png';

/**
 * Carga la imagen de la vegetación y calcula su recorte de márgenes
 * transparentes. Si falla, devuelve `null`.
 * @returns {Promise<{imagen:HTMLImageElement, recorte:{x:number, y:number, ancho:number, alto:number}}|null>}
 */
export async function cargarImagenVegetacion() {
  const imagen = await cargarImagen(RUTA_IMAGEN_VEGETACION);
  const recorte = calcularRecorteTransparente(imagen);

  if (!recorte) {
    throw new Error('La imagen de la vegetación no tiene contenido visible.');
  }

  return { imagen, recorte };
}

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../interfaz/lienzo/renderizador.js').crearRenderizador>} opciones.renderizador
 * @param {ReturnType<import('../interfaz/componentes/notificaciones.js').crearNotificaciones>} opciones.notificaciones
 */
export function crearSincronizacionImagenesVegetacion({ renderizador, notificaciones }) {
  let iniciada = false;

  return {
    /**
     * Lanza la carga una sola vez. Mientras no termina, el renderizador
     * mantiene el respaldo de fichas verdes.
     */
    sincronizar() {
      if (iniciada) {
        return;
      }

      iniciada = true;

      cargarImagenVegetacion()
        .then((datos) => {
          renderizador.establecerImagenVegetacion(datos);
        })
        .catch(() => {
          notificaciones.aviso(
            'No se pudo cargar la imagen de la vegetación: se muestran fichas verdes.',
          );
        });
    },
  };
}
