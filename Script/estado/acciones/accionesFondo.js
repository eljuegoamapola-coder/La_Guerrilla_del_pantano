/**
 * Acciones sobre la imagen de calco.
 */

import { calcularColocacionInicial, normalizarFondo } from '../../dominio/modelo/fondo.js';

/**
 * @param {ReturnType<import('../almacen.js').crearAlmacen>} almacen
 */
export function crearAccionesFondo(almacen) {
  /**
   * @param {Partial<import('../../dominio/modelo/fondo.js').Fondo>} cambios
   * @param {{registrar?:boolean}} opciones
   * @returns {boolean}
   */
  function actualizar(cambios, { registrar = true } = {}) {
    return almacen.actualizarMapa(
      (mapa) => {
        const fondo = normalizarFondo({ ...mapa.fondo, ...cambios }, mapa.ancho);

        if (
          fondo.visible === mapa.fondo.visible &&
          fondo.opacidad === mapa.fondo.opacidad &&
          fondo.x === mapa.fondo.x &&
          fondo.y === mapa.fondo.y &&
          fondo.anchoCeldas === mapa.fondo.anchoCeldas &&
          fondo.imagen === mapa.fondo.imagen &&
          fondo.nombre === mapa.fondo.nombre &&
          fondo.anchoOriginal === mapa.fondo.anchoOriginal &&
          fondo.altoOriginal === mapa.fondo.altoOriginal
        ) {
          return mapa;
        }

        return { ...mapa, fondo };
      },
      { registrar },
    );
  }

  return {
    /**
     * Carga una imagen y la coloca ajustada al mapa.
     * @param {{imagen:string, nombre:string, anchoOriginal:number, altoOriginal:number}} datos
     */
    cargarImagen(datos) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa || !datos?.imagen) {
        return false;
      }

      const colocacion = calcularColocacionInicial(
        estado.mapa.ancho,
        estado.mapa.alto,
        datos.anchoOriginal,
        datos.altoOriginal,
      );

      return actualizar(
        {
          imagen: datos.imagen,
          nombre: datos.nombre,
          anchoOriginal: datos.anchoOriginal,
          altoOriginal: datos.altoOriginal,
          visible: true,
          opacidad: 0.55,
          x: colocacion.x,
          y: colocacion.y,
          anchoCeldas: colocacion.anchoCeldas,
        },
        { registrar: true },
      );
    },

    /**
     * @param {string} nombre
     */
    quitarImagen() {
      return actualizar(
        {
          imagen: null,
          nombre: '',
          visible: false,
          anchoOriginal: 0,
          altoOriginal: 0,
        },
        { registrar: true },
      );
    },

    /**
     * @param {boolean} visible
     * @param {{registrar?:boolean}} opciones
     */
    cambiarVisibilidad(visible, { registrar = true } = {}) {
      return actualizar({ visible: Boolean(visible) }, { registrar });
    },

    /**
     * @param {number} opacidad Entre 0 y 1.
     * @param {{registrar?:boolean}} opciones
     */
    cambiarOpacidad(opacidad, { registrar = true } = {}) {
      return actualizar({ opacidad: Number(opacidad) }, { registrar });
    },

    /**
     * @param {number} anchoCeldas
     * @param {{registrar?:boolean}} opciones
     */
    cambiarEscala(anchoCeldas, { registrar = true } = {}) {
      return actualizar({ anchoCeldas: Number(anchoCeldas) }, { registrar });
    },

    /**
     * @param {number} dx Celdas.
     * @param {number} dy Celdas.
     * @param {{registrar?:boolean}} opciones
     */
    mover(dx, dy, { registrar = true } = {}) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa) {
        return false;
      }

      return actualizar(
        { x: estado.mapa.fondo.x + Number(dx), y: estado.mapa.fondo.y + Number(dy) },
        { registrar },
      );
    },

    /**
     * Coloca el fondo otra vez centrado y ajustado al mapa.
     * @param {{registrar?:boolean}} opciones
     */
    recentrar({ registrar = true } = {}) {
      const estado = almacen.obtenerEstado();

      if (!estado.mapa || !estado.mapa.fondo.imagen) {
        return false;
      }

      const colocacion = calcularColocacionInicial(
        estado.mapa.ancho,
        estado.mapa.alto,
        estado.mapa.fondo.anchoOriginal,
        estado.mapa.fondo.altoOriginal,
      );

      return actualizar(
        {
          x: colocacion.x,
          y: colocacion.y,
          anchoCeldas: colocacion.anchoCeldas,
        },
        { registrar },
      );
    },
  };
}
