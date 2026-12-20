/**
 * Paleta de herramientas de edición.
 */

import { HERRAMIENTAS } from '../../dominio/constantes/limites.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>} opciones.acciones
 */
export function crearBarraHerramientas({ contenedor, acciones }) {
  const ayuda = crear('p', { clase: 'ayuda-herramienta' });
  /** @type {Map<string, HTMLButtonElement>} */
  const botones = new Map();

  const rejilla = crear('div', { clase: 'rejilla-herramientas' });

  for (const herramienta of HERRAMIENTAS) {
    const boton = crear(
      'button',
      {
        clase: 'herramienta',
        tipo: 'button',
        titulo: `${herramienta.nombre} (${herramienta.atajo})`,
        dataset: { herramienta: herramienta.id },
        on: { click: () => acciones.seleccionarHerramienta(herramienta.id) },
      },
      crear('span', { clase: 'herramienta__icono', texto: herramienta.icono }),
      crear('span', {
        clase: 'herramienta__nombre',
        texto: herramienta.nombreCorto ?? herramienta.nombre,
      }),
      crear('kbd', { clase: 'herramienta__atajo', texto: herramienta.atajo }),
    );

    botones.set(herramienta.id, boton);
    rejilla.append(boton);
  }

  contenedor.append(rejilla, ayuda);

  return {
    /**
     * @param {import('../../estado/almacen.js').EstadoAplicacion} estado
     */
    actualizar(estado) {
      for (const [id, boton] of botones) {
        const activa = id === estado.herramienta;
        boton.classList.toggle('herramienta--activa', activa);
        boton.setAttribute('aria-pressed', String(activa));
      }

      const herramienta = HERRAMIENTAS.find((elemento) => elemento.id === estado.herramienta);
      ayuda.textContent = herramienta?.descripcion ?? '';
    },
  };
}
