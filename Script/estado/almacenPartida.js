/**
 * Almacén del modo juego.
 * Mantiene el mapa elegido, la fase de la interfaz, la partida en curso y las
 * preferencias de vista. La partida no se guarda en el navegador: vive mientras
 * la página está abierta; las preferencias de vista sí se persisten aparte.
 */

import { crearPreferenciasVistaIniciales } from '../dominio/reglas/preferenciasVista.js';

/**
 * @typedef {'mapa'|'preparacion'|'partida'} FaseJuego
 * @typedef {Object} EstadoJuego
 * @property {FaseJuego} fase
 * @property {import('../dominio/modelo/mapa.js').DocumentoMapa|null} mapa
 * @property {number} jugadores
 * @property {import('../dominio/modelo/partida.js').Partida|null} partida
 * @property {import('../dominio/reglas/preferenciasVista.js').PreferenciasVista} preferenciasVista
 */

/**
 * @returns {EstadoJuego}
 */
export function crearEstadoPartidaInicial() {
  return {
    fase: 'mapa',
    mapa: null,
    jugadores: 4,
    partida: null,
    preferenciasVista: crearPreferenciasVistaIniciales(),
  };
}

/**
 * Crea el almacén del modo juego.
 * @param {EstadoJuego} estadoInicial
 */
export function crearAlmacenPartida(estadoInicial) {
  /** @type {EstadoJuego} */
  let estado = estadoInicial;
  /** @type {Set<(estado:EstadoJuego)=>void>} */
  const suscriptores = new Set();

  function notificar() {
    for (const suscriptor of [...suscriptores]) {
      try {
        suscriptor(estado);
      } catch (error) {
        console.error('Error en un suscriptor del almacén de partida:', error);
      }
    }
  }

  return {
    /**
     * @returns {EstadoJuego}
     */
    obtenerEstado() {
      return estado;
    },

    /**
     * @param {(estado:EstadoJuego)=>void} suscriptor
     * @returns {()=>void}
     */
    suscribir(suscriptor) {
      suscriptores.add(suscriptor);
      suscriptor(estado);

      return () => {
        suscriptores.delete(suscriptor);
      };
    },

    /**
     * Reemplaza parcialmente el estado y notifica a los suscriptores.
     * @param {Partial<EstadoJuego>} cambios
     */
    actualizar(cambios) {
      estado = { ...estado, ...cambios };
      notificar();
    },
  };
}
