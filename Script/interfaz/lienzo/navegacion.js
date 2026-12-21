/**
 * Navegación de solo lectura por el lienzo del modo juego:
 * rueda para acercar, arrastrar para desplazar y doble clic para encajar.
 */

import { ZOOM_PASO } from '../../dominio/constantes/limites.js';

/**
 * @param {Object} opciones
 * @param {HTMLCanvasElement} opciones.canvas
 * @param {ReturnType<import('./renderizador.js').crearRenderizador>} opciones.renderizador
 */
export function crearNavegacion({ canvas, renderizador }) {
  let arrastre = null;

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

    arrastre = { id: evento.pointerId, x: evento.clientX, y: evento.clientY };

    if (typeof canvas.setPointerCapture === 'function') {
      canvas.setPointerCapture(evento.pointerId);
    }

    canvas.classList.add('arrastrando');
  }

  /**
   * @param {PointerEvent} evento
   */
  function alMover(evento) {
    if (!arrastre || arrastre.id !== evento.pointerId) {
      return;
    }

    const dx = evento.clientX - arrastre.x;
    const dy = evento.clientY - arrastre.y;
    arrastre.x = evento.clientX;
    arrastre.y = evento.clientY;
    renderizador.mover(dx, dy);
  }

  /**
   * @param {PointerEvent} evento
   */
  function alSoltar(evento) {
    if (!arrastre || arrastre.id !== evento.pointerId) {
      return;
    }

    if (typeof canvas.releasePointerCapture === 'function') {
      try {
        canvas.releasePointerCapture(evento.pointerId);
      } catch {
        // El puntero ya no está capturado por el lienzo.
      }
    }

    arrastre = null;
    canvas.classList.remove('arrastrando');
  }

  function alDobleClic() {
    renderizador.encajar();
  }

  canvas.addEventListener('wheel', alGirarRueda, { passive: false });
  canvas.addEventListener('pointerdown', alPulsar);
  canvas.addEventListener('pointermove', alMover);
  canvas.addEventListener('pointerup', alSoltar);
  canvas.addEventListener('pointercancel', alSoltar);
  canvas.addEventListener('dblclick', alDobleClic);

  return {
    destruir() {
      canvas.removeEventListener('wheel', alGirarRueda);
      canvas.removeEventListener('pointerdown', alPulsar);
      canvas.removeEventListener('pointermove', alMover);
      canvas.removeEventListener('pointerup', alSoltar);
      canvas.removeEventListener('pointercancel', alSoltar);
      canvas.removeEventListener('dblclick', alDobleClic);
      canvas.classList.remove('arrastrando');
    },
  };
}
