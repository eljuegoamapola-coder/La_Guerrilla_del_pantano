/**
 * Punto de entrada del modo juego.
 */

import { iniciarJuego } from './composicionJuego.js';

function mostrarErrorFatal(error) {
  console.error('Error al iniciar el modo juego:', error);
  const aviso = document.createElement('div');
  aviso.style.cssText = [
    'position:fixed',
    'inset:16px',
    'z-index:9999',
    'display:grid',
    'place-items:center',
    'padding:24px',
    'border:1px solid #7f3a35',
    'border-radius:12px',
    'background:#160f0d',
    'color:#f3d7d4',
    'font:14px/1.5 system-ui, sans-serif',
    'text-align:center',
  ].join(';');
  const detalle = document.createElement('pre');
  detalle.style.cssText =
    'max-width:900px;max-height:45vh;margin:14px auto 0;padding:12px;overflow:auto;border:1px solid #4d2926;border-radius:8px;background:#0d0908;color:#e6b9b4;font:11px/1.45 monospace;text-align:left;white-space:pre-wrap;';
  detalle.textContent = `${error?.message ?? error}\n\n${error?.stack ?? ''}`;
  const caja = document.createElement('div');
  caja.innerHTML =
    '<h1 style="font-size:18px;margin:0 0 8px">No se pudo iniciar el modo juego</h1>' +
    '<p style="margin:0">Revisa la consola del navegador. Recuerda abrir el proyecto con un servidor local, por ejemplo: <code>python3 -m http.server 8000</code>.</p>';
  caja.append(detalle);
  aviso.append(caja);
  document.body.append(aviso);
}

function iniciar() {
  try {
    window.aplicacionGuerrillaJuego = iniciarJuego();
  } catch (error) {
    mostrarErrorFatal(error);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', iniciar, { once: true });
} else {
  iniciar();
}
