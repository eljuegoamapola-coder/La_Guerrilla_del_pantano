/**
 * Navegación del lienzo del modo juego:
 * rueda para acercar, arrastrar para desplazar, doble clic para encajar y
 * clic (sin arrastre) para avisar de la casilla pulsada.
 */

import { ZOOM_PASO } from '../../dominio/constantes/limites.js';

/** Distancia en píxeles a partir de la cual un puntero pulsado se considera arrastre. */
const UMBRAL_ARRASTRE = 5;

/**
 * @param {Object} opciones
 * @param {HTMLCanvasElement} opciones.canvas
 * @param {ReturnType<import('./renderizador.js').crearRenderizador>} opciones.renderizador
 * @param {(casilla:{x:number, y:number})=>boolean|void} [opciones.alPulsarCasilla]
 *   Se llama al soltar un clic sin arrastre sobre el mapa. Si devuelve `true`,
 *   el clic se considera consumido y no dispara el encaje por doble clic.
 */
export function crearNavegacion({ canvas, renderizador, alPulsarCasilla = () => false }) {
  /** @type {null | {id:number, inicioX:number, inicioY:number, ultimoX:number, ultimoY:number, arrastrado:boolean}} */
  let puntero = null;
  let ultimoClicConsumido = false;

  /**
   * @param {WheelEvent} evento
   */
  function alGirarRueda(evento) {
    evento.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const x = evento.clientX - rect.left;
    const y = evento.clientY - rect.top;
    const factor = evento.deltaY < 0 ? ZOOM_PASO : 1 / ZOOM_PASO;
    renderizador.zoomEnPunto(factor, x, y);
  }

  /**
   * @param {PointerEvent} evento
   */
  function alPulsar(evento) {
    if (evento.button !== 0 && evento.pointerType === 'mouse') {
      return;
    }

    puntero = {
      id: evento.pointerId,
      inicioX: evento.clientX,
      inicioY: evento.clientY,
      ultimoX: evento.clientX,
      ultimoY: evento.clientY,
      arrastrado: false,
    };

    if (typeof canvas.setPointerCapture === 'function') {
      canvas.setPointerCapture(evento.pointerId);
    }
  }

  /**
   * @param {PointerEvent} evento
   */
  function alMover(evento) {
    if (!puntero || puntero.id !== evento.pointerId) {
      return;
    }

    if (!puntero.arrastrado) {
      const dxTotal = evento.clientX - puntero.inicioX;
      const dyTotal = evento.clientY - puntero.inicioY;

      if (Math.hypot(dxTotal, dyTotal) < UMBRAL_ARRASTRE) {
        return;
      }

      puntero.arrastrado = true;
      canvas.classList.add('arrastrando');
      renderizador.mover(dxTotal, dyTotal);
      puntero.ultimoX = evento.clientX;
      puntero.ultimoY = evento.clientY;
      return;
    }

    const dx = evento.clientX - puntero.ultimoX;
    const dy = evento.clientY - puntero.ultimoY;
    puntero.ultimoX = evento.clientX;
    puntero.ultimoY = evento.clientY;
    renderizador.mover(dx, dy);
  }

  function soltarCaptura(evento) {
    if (typeof canvas.releasePointerCapture === 'function') {
      try {
        canvas.releasePointerCapture(evento.pointerId);
      } catch {
        // El puntero ya no está capturado por el lienzo.
      }
    }
  }

  /**
   * @param {PointerEvent} evento
   */
  function alSoltar(evento) {
    if (!puntero || puntero.id !== evento.pointerId) {
      return;
    }

    const eraClic = !puntero.arrastrado;
    puntero = null;
    canvas.classList.remove('arrastrando');
    soltarCaptura(evento);

    if (!eraClic) {
      ultimoClicConsumido = false;
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const casilla = renderizador.convertirPantallaACasilla(
      evento.clientX - rect.left,
      evento.clientY - rect.top,
    );

    if (!Number.isInteger(casilla.x) || !Number.isInteger(casilla.y)) {
      ultimoClicConsumido = false;
      return;
    }

    ultimoClicConsumido = alPulsarCasilla({ x: casilla.x, y: casilla.y }) === true;
  }

  /**
   * @param {PointerEvent} evento
   */
  function alCancelar(evento) {
    if (!puntero || puntero.id !== evento.pointerId) {
      return;
    }

    puntero = null;
    canvas.classList.remove('arrastrando');
    soltarCaptura(evento);
  }

  function alDobleClic() {
    if (ultimoClicConsumido) {
      ultimoClicConsumido = false;
      return;
    }

    renderizador.encajar();
  }

  canvas.addEventListener('wheel', alGirarRueda, { passive: false });
  canvas.addEventListener('pointerdown', alPulsar);
  canvas.addEventListener('pointermove', alMover);
  canvas.addEventListener('pointerup', alSoltar);
  canvas.addEventListener('pointercancel', alCancelar);
  canvas.addEventListener('dblclick', alDobleClic);

  return {
    destruir() {
      canvas.removeEventListener('wheel', alGirarRueda);
      canvas.removeEventListener('pointerdown', alPulsar);
      canvas.removeEventListener('pointermove', alMover);
      canvas.removeEventListener('pointerup', alSoltar);
      canvas.removeEventListener('pointercancel', alCancelar);
      canvas.removeEventListener('dblclick', alDobleClic);
      canvas.classList.remove('arrastrando');
    },
  };
}
