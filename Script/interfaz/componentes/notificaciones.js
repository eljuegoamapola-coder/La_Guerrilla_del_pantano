/**
 * Notificaciones flotantes.
 */

import { crear } from '../utilidadesDom.js';

/**
 * @param {HTMLElement} contenedor
 */
export function crearNotificaciones(contenedor) {
  /**
   * @param {string} mensaje
   * @param {'info'|'exito'|'error'|'aviso'} tipo
   * @param {number} duracion
   */
  function mostrar(mensaje, tipo = 'info', duracion = 3800) {
    const iconos = { info: 'i', exito: '✓', error: '!', aviso: '⚠' };
    const notificacion = crear(
      'div',
      { clase: ['notificacion', `notificacion--${tipo}`], atributos: { role: 'status' } },
      crear('span', { clase: 'notificacion__icono', texto: iconos[tipo] ?? 'i' }),
      crear('span', { clase: 'notificacion__texto', texto: mensaje }),
      crear('button', {
        clase: 'notificacion__cerrar',
        tipo: 'button',
        texto: '×',
        ariaLabel: 'Cerrar notificación',
        on: { click: () => cerrar(notificacion) },
      }),
    );

    let temporizador = setTimeout(() => cerrar(notificacion), duracion);

    notificacion.addEventListener('mouseenter', () => clearTimeout(temporizador));
    notificacion.addEventListener('mouseleave', () => {
      temporizador = setTimeout(() => cerrar(notificacion), 1800);
    });

    contenedor.append(notificacion);

    while (contenedor.children.length > 4) {
      contenedor.firstElementChild?.remove();
    }

    function cerrar(elemento) {
      clearTimeout(temporizador);
      elemento.classList.add('notificacion--saliendo');
      setTimeout(() => elemento.remove(), 180);
    }
  }

  return {
    info: (mensaje) => mostrar(mensaje, 'info'),
    exito: (mensaje) => mostrar(mensaje, 'exito'),
    error: (mensaje) => mostrar(mensaje, 'error', 6500),
    aviso: (mensaje) => mostrar(mensaje, 'aviso', 5000),
    mostrar,
  };
}
