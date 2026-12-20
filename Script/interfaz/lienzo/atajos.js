/**
 * Atajos de teclado del editor.
 */

import { HERRAMIENTAS } from '../../dominio/constantes/limites.js';
import { TERRENOS } from '../../dominio/constantes/terrenos.js';
import { esCampoDeTexto } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../../estado/almacen.js').crearAlmacen>} opciones.almacen
 * @param {{editor:ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>,mapa:ReturnType<import('../../estado/acciones/accionesMapa.js').crearAccionesMapa>}} opciones.acciones
 * @param {ReturnType<import('./renderizador.js').crearRenderizador>} opciones.renderizador
 */
export function crearAtajos({ almacen, acciones, renderizador }) {
  /**
   * @param {KeyboardEvent} evento
   */
  function alPulsar(evento) {
    if (
      document.querySelector('dialog[open]') ||
      esCampoDeTexto(evento.target) ||
      !almacen.obtenerEstado().mapa
    ) {
      return;
    }

    const tecla = evento.key.toLowerCase();
    const conControl = evento.ctrlKey || evento.metaKey;

    if (conControl && tecla === 'z') {
      evento.preventDefault();

      if (evento.shiftKey) {
        acciones.mapa.rehacer();
      } else {
        acciones.mapa.deshacer();
      }

      return;
    }

    if (conControl && tecla === 'y') {
      evento.preventDefault();
      acciones.mapa.rehacer();
      return;
    }

    if (conControl || evento.altKey) {
      return;
    }

    if (tecla === 'escape') {
      acciones.editor.limpiarSeleccion();
      return;
    }

    if (tecla === '+' || tecla === '=') {
      evento.preventDefault();
      renderizador.acercar();
      return;
    }

    if (tecla === '-') {
      evento.preventDefault();
      renderizador.alejar();
      return;
    }

    if (tecla === '0') {
      evento.preventDefault();
      renderizador.encajar();
      return;
    }

    const numero = Number(tecla);

    if (Number.isInteger(numero) && numero >= 1 && numero <= TERRENOS.length) {
      acciones.editor.seleccionarElemento(TERRENOS[numero - 1].id);
      return;
    }

    const herramienta = HERRAMIENTAS.find(
      (elemento) => elemento.atajo.toLowerCase() === tecla,
    );

    if (herramienta) {
      acciones.editor.seleccionarHerramienta(herramienta.id);
    }
  }

  document.addEventListener('keydown', alPulsar);

  return {
    destruir() {
      document.removeEventListener('keydown', alPulsar);
    },
  };
}
