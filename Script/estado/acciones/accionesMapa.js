/**
 * Acciones sobre el documento del mapa: creación, pintado e historial.
 * El pintado distingue entre terrenos (suelo) y el marcador de spawn (capa).
 */

import { crearDocumentoMapa, obtenerTerrenoEn } from '../../dominio/modelo/mapa.js';
import { esMarcadorSpawn } from '../../dominio/constantes/terrenos.js';
import {
  borrarCeldas,
  calcularRelleno,
  calcularZonaTerreno,
  celdasDeRectanguloEnMapa,
  pintarCeldas,
} from '../../dominio/reglas/pintado.js';
import {
  marcarCasillasSpawn,
  quitarCasillasSpawn,
} from '../../dominio/reglas/spawns.js';

/**
 * @param {ReturnType<import('../almacen.js').crearAlmacen>} almacen
 */
export function crearAccionesMapa(almacen) {
  return {
    /**
     * Crea y carga un mapa nuevo.
     * @param {{nombre?:string, ancho:number, alto:number, terrenoBase?:string, descripcion?:string}} opciones
     * @returns {import('../../dominio/modelo/mapa.js').DocumentoMapa}
     */
    crear(opciones) {
      const mapa = crearDocumentoMapa(opciones);
      almacen.reemplazarDocumento(mapa);
      return mapa;
    },

    /**
     * Carga una plantilla ya normalizada.
     * @param {import('../../dominio/modelo/mapa.js').DocumentoMapa} mapa
     */
    cargar(mapa) {
      almacen.reemplazarDocumento(mapa);
    },

    /**
     * Pinta un conjunto de casillas con un terreno o marca spawns encima.
     * @param {Array<{x:number,y:number}>} celdas
     * @param {string} idElemento
     * @param {{registrar?:boolean}} opciones
     * @returns {boolean}
     */
    pintar(celdas, idElemento, { registrar = true } = {}) {
      if (esMarcadorSpawn(idElemento)) {
        return almacen.actualizarMapa(
          (mapa) => marcarCasillasSpawn(mapa, celdas),
          { registrar },
        );
      }

      return almacen.actualizarMapa(
        (mapa) => pintarCeldas(mapa, celdas, idElemento),
        { registrar },
      );
    },

    /**
     * Rellena por inundación desde una casilla con un terreno o marca spawns.
     * @param {number} x
     * @param {number} y
     * @param {string} idElemento
     * @param {{registrar?:boolean}} opciones
     * @returns {boolean}
     */
    rellenar(x, y, idElemento, { registrar = true } = {}) {
      if (esMarcadorSpawn(idElemento)) {
        return almacen.actualizarMapa(
          (mapa) => {
            const celdas = calcularZonaTerreno(mapa, x, y);
            return celdas.length > 0 ? marcarCasillasSpawn(mapa, celdas) : mapa;
          },
          { registrar },
        );
      }

      return almacen.actualizarMapa(
        (mapa) => {
          const celdas = calcularRelleno(mapa, x, y, idElemento);
          return celdas.length > 0 ? pintarCeldas(mapa, celdas, idElemento) : mapa;
        },
        { registrar },
      );
    },

    /**
     * Pinta todas las casillas de un rectángulo o marca spawns encima.
     * @param {{x:number,y:number,ancho:number,alto:number}} rectangulo
     * @param {string} idElemento
     * @param {{registrar?:boolean}} opciones
     * @returns {boolean}
     */
    pintarRectangulo(rectangulo, idElemento, { registrar = true } = {}) {
      if (esMarcadorSpawn(idElemento)) {
        return almacen.actualizarMapa(
          (mapa) => {
            const celdas = celdasDeRectanguloEnMapa(mapa, rectangulo);
            return celdas.length > 0 ? marcarCasillasSpawn(mapa, celdas) : mapa;
          },
          { registrar },
        );
      }

      return almacen.actualizarMapa(
        (mapa) => {
          const celdas = celdasDeRectanguloEnMapa(mapa, rectangulo);
          return celdas.length > 0 ? pintarCeldas(mapa, celdas, idElemento) : mapa;
        },
        { registrar },
      );
    },

    /**
     * Quita el marcador de spawn de un conjunto de casillas conservando el terreno.
     * @param {Array<{x:number,y:number}>} celdas
     * @param {{registrar?:boolean}} opciones
     * @returns {boolean}
     */
    quitarSpawns(celdas, { registrar = true } = {}) {
      return almacen.actualizarMapa(
        (mapa) => quitarCasillasSpawn(mapa, celdas),
        { registrar },
      );
    },

    /**
     * Borra: quita el spawn si existe; si no, devuelve la casilla al terreno base.
     * @param {Array<{x:number,y:number}>} celdas
     * @param {{registrar?:boolean}} opciones
     * @returns {boolean}
     */
    borrar(celdas, { registrar = true } = {}) {
      return almacen.actualizarMapa(
        (mapa) => borrarCeldas(mapa, celdas, mapa.terrenoBase),
        { registrar },
      );
    },

    /**
     * @param {string} nombre
     * @returns {boolean}
     */
    renombrar(nombre) {
      const limpio = String(nombre ?? '').trim();

      if (!limpio) {
        return false;
      }

      return almacen.actualizarMapa(
        (mapa) => (mapa.nombre === limpio ? mapa : { ...mapa, nombre: limpio }),
        { registrar: true },
      );
    },

    /**
     * @param {string} descripcion
     * @returns {boolean}
     */
    actualizarDescripcion(descripcion) {
      const limpia = String(descripcion ?? '');
      return almacen.actualizarMapa(
        (mapa) => (mapa.descripcion === limpia ? mapa : { ...mapa, descripcion: limpia }),
        { registrar: true },
      );
    },

    deshacer() {
      return almacen.deshacer();
    },

    rehacer() {
      return almacen.rehacer();
    },
  };
}
