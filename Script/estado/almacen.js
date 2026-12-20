/**
 * Almacén central del editor.
 * Es el único lugar que muta el estado de la aplicación y notifica a la interfaz.
 */

import { HERRAMIENTA_POR_DEFECTO } from '../dominio/constantes/limites.js';
import { TERRENO_POR_DEFECTO } from '../dominio/constantes/terrenos.js';
import {
  crearHistorialVacio,
  deshacerCambio,
  rehacerCambio,
  registrarCambio,
} from './historial.js';

/**
 * @typedef {'guardado'|'pendiente'} EstadoGuardado
 * @typedef {Object} EstadoAplicacion
 * @property {import('../dominio/modelo/mapa.js').DocumentoMapa|null} mapa
 * @property {string} herramienta
 * @property {string} elementoSeleccionado
 * @property {string|null} cuadranteSeleccionado
 * @property {{x:number,y:number}|null} casillaSeleccionada
 * @property {boolean} mostrarCuadricula
 * @property {boolean} mostrarCobertura
 * @property {EstadoGuardado} guardado
 * @property {import('./historial.js').Historial} historial
 */

/**
 * @returns {EstadoAplicacion}
 */
export function crearEstadoInicial() {
  return {
    mapa: null,
    herramienta: HERRAMIENTA_POR_DEFECTO,
    elementoSeleccionado: TERRENO_POR_DEFECTO,
    cuadranteSeleccionado: null,
    casillaSeleccionada: null,
    mostrarCuadricula: true,
    mostrarCobertura: true,
    guardado: 'guardado',
    historial: crearHistorialVacio(),
  };
}

/**
 * Crea el almacén central.
 * @param {EstadoAplicacion} estadoInicial
 */
export function crearAlmacen(estadoInicial) {
  /** @type {EstadoAplicacion} */
  let estado = estadoInicial;
  /** @type {Set<(estado:EstadoAplicacion)=>void>} */
  const suscriptores = new Set();
  let notificando = false;

  function notificar() {
    if (notificando) {
      return;
    }

    notificando = true;

    try {
      for (const suscriptor of [...suscriptores]) {
        try {
          suscriptor(estado);
        } catch (error) {
          console.error('Error en un suscriptor del almacén:', error);
        }
      }
    } finally {
      notificando = false;
    }
  }

  function limpiarSeleccionInvalida(nuevoEstado) {
    let estadoLimpio = nuevoEstado;
    const mapa = nuevoEstado.mapa;

    if (
      mapa &&
      nuevoEstado.cuadranteSeleccionado &&
      !mapa.cuadrantes.some((cuadrante) => cuadrante.id === nuevoEstado.cuadranteSeleccionado)
    ) {
      estadoLimpio = { ...estadoLimpio, cuadranteSeleccionado: null };
    }

    const casilla = estadoLimpio.casillaSeleccionada;

    if (
      casilla &&
      (!mapa ||
        casilla.x < 0 ||
        casilla.y < 0 ||
        casilla.x >= mapa.ancho ||
        casilla.y >= mapa.alto)
    ) {
      estadoLimpio = { ...estadoLimpio, casillaSeleccionada: null };
    }

    return estadoLimpio;
  }

  return {
    /**
     * @returns {EstadoAplicacion}
     */
    obtenerEstado() {
      return estado;
    },

    /**
     * @param {(estado:EstadoAplicacion)=>void} suscriptor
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
     * Actualiza partes del estado de edición sin tocar el documento ni el historial.
     * @param {Partial<EstadoAplicacion>} cambios
     */
    actualizarEditor(cambios) {
      estado = { ...estado, ...cambios };
      notificar();
    },

    /**
     * Aplica una transformación pura al documento actual.
     * Solo crea una entrada de historial si el documento cambia realmente.
     * @param {(mapa:import('../dominio/modelo/mapa.js').DocumentoMapa)=>import('../dominio/modelo/mapa.js').DocumentoMapa} transformador
     * @param {{registrar?:boolean}} opciones
     * @returns {boolean} True si el documento cambió.
     */
    actualizarMapa(transformador, { registrar = true } = {}) {
      if (!estado.mapa) {
        return false;
      }

      const anterior = estado.mapa;
      const siguiente = transformador(anterior);

      if (siguiente === anterior) {
        return false;
      }

      const historial = registrar
        ? registrarCambio(estado.historial, anterior)
        : estado.historial;

      estado = limpiarSeleccionInvalida({
        ...estado,
        mapa: siguiente,
        historial,
        guardado: 'pendiente',
      });

      notificar();
      return true;
    },

    /**
     * Reemplaza el documento (nuevo mapa, plantilla cargada o ejemplo importado).
     * Limpia el historial porque no tiene sentido deshacer entre mapas distintos.
     * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} mapa
     * @param {{guardado?:EstadoGuardado}} opciones
     */
    reemplazarDocumento(mapa, { guardado = 'guardado' } = {}) {
      estado = {
        ...estado,
        mapa,
        cuadranteSeleccionado: null,
        casillaSeleccionada: null,
        historial: crearHistorialVacio(),
        guardado,
      };

      notificar();
    },

    deshacer() {
      if (!estado.mapa) {
        return false;
      }

      const resultado = deshacerCambio(estado.historial, estado.mapa);

      if (!resultado) {
        return false;
      }

      estado = limpiarSeleccionInvalida({
        ...estado,
        mapa: resultado.documento,
        historial: resultado.historial,
        guardado: 'pendiente',
      });

      notificar();
      return true;
    },

    rehacer() {
      if (!estado.mapa) {
        return false;
      }

      const resultado = rehacerCambio(estado.historial, estado.mapa);

      if (!resultado) {
        return false;
      }

      estado = limpiarSeleccionInvalida({
        ...estado,
        mapa: resultado.documento,
        historial: resultado.historial,
        guardado: 'pendiente',
      });

      notificar();
      return true;
    },

    marcarGuardado() {
      if (estado.guardado === 'guardado') {
        return;
      }

      estado = { ...estado, guardado: 'guardado' };
      notificar();
    },
  };
}
