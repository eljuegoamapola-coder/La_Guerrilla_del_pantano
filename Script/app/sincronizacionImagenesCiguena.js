/**
 * Carga las imágenes de los tipos de cigüeña y sus recortes automáticos de
 * márgenes transparentes, y las entrega al renderizador del modo juego.
 */

import { TIPOS_CIGUENA } from '../dominio/constantes/tiposCiguena.js';
import { calcularRecorteTransparente, cargarImagen } from '../infraestructura/imagenes.js';

/**
 * Carga en paralelo la imagen de cada tipo de cigüeña y calcula su recorte
 * de márgenes transparentes. Las que fallan se devuelven en `fallidas`.
 * @returns {Promise<{imagenes:Record<string, {imagen:HTMLImageElement, recorte:{x:number, y:number, ancho:number, alto:number}}>, fallidas:string[]}>}
 */
export async function cargarImagenesCiguenas() {
  const resultados = await Promise.allSettled(
    TIPOS_CIGUENA.map(async (tipo) => {
      const imagen = await cargarImagen(tipo.imagen);
      const recorte = calcularRecorteTransparente(imagen);

      if (!recorte) {
        throw new Error(`La imagen de ${tipo.nombre} no tiene contenido visible.`);
      }

      return [tipo.id, { imagen, recorte }];
    }),
  );

  /** @type {Record<string, {imagen:HTMLImageElement, recorte:{x:number, y:number, ancho:number, alto:number}}>} */
  const imagenes = {};
  const fallidas = [];

  resultados.forEach((resultado, indice) => {
    if (resultado.status === 'fulfilled') {
      const [id, datos] = resultado.value;
      imagenes[id] = datos;
    } else {
      fallidas.push(TIPOS_CIGUENA[indice].nombre);
    }
  });

  return { imagenes, fallidas };
}

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../interfaz/lienzo/renderizador.js').crearRenderizador>} opciones.renderizador
 * @param {ReturnType<import('../interfaz/componentes/notificaciones.js').crearNotificaciones>} opciones.notificaciones
 */
export function crearSincronizacionImagenesCiguena({ renderizador, notificaciones }) {
  let iniciada = false;

  return {
    /**
     * Lanza la carga una sola vez. Mientras no termina, el renderizador
     * mantiene el respaldo de fichas de color.
     */
    sincronizar() {
      if (iniciada) {
        return;
      }

      iniciada = true;

      cargarImagenesCiguenas()
        .then(({ imagenes, fallidas }) => {
          renderizador.establecerImagenesCiguena(imagenes);

          if (fallidas.length > 0) {
            notificaciones.aviso(
              `No se pudieron cargar las imágenes de cigüeña: ${fallidas.join(', ')}. Esos tipos se muestran como ficha de color.`,
            );
          }
        })
        .catch(() => {
          notificaciones.aviso(
            'No se pudieron cargar las imágenes de cigüeña: se muestran fichas de color.',
          );
        });
    },
  };
}
