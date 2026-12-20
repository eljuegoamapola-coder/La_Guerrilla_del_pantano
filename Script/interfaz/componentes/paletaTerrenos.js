/**
 * Paleta de terrenos y del marcador de spawn.
 */

import { ELEMENTOS_PINTADO, esMarcadorSpawn } from '../../dominio/constantes/terrenos.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>} opciones.acciones
 */
export function crearPaletaTerrenos({ contenedor, acciones }) {
  /** @type {Map<string, HTMLButtonElement>} */
  const botones = new Map();
  const rejilla = crear('div', { clase: 'paleta-terrenos' });

  for (const elemento of ELEMENTOS_PINTADO) {
    const esSpawn = esMarcadorSpawn(elemento.id);
    const muestra = crear('span', {
      clase: 'terreno__muestra',
      atributos: { style: `--color-terreno: ${elemento.color};` },
      texto:
        esSpawn
          ? 'N'
          : elemento.id === 'nido_huevos'
            ? 'H'
            : '',
    });

    const boton = crear(
      'button',
      {
        clase: 'terreno',
        tipo: 'button',
        titulo: `${elemento.nombre} · ${elemento.descripcion}`,
        dataset: { terreno: elemento.id },
        on: { click: () => acciones.seleccionarElemento(elemento.id) },
      },
      muestra,
      crear('span', { clase: 'terreno__nombre', texto: elemento.nombreCorto }),
    );

    botones.set(elemento.id, boton);
    rejilla.append(boton);
  }

  const nota = crear('p', {
    clase: 'nota-paleta',
    texto:
      'El Spawn se pinta encima del terreno sin sustituirlo. Cada casilla recibe un número de casilla automático dentro de su cuadrante; usa la herramienta Seleccionar para cambiarlo.',
  });

  contenedor.append(rejilla, nota);

  return {
    /**
     * @param {import('../../estado/almacen.js').EstadoAplicacion} estado
     */
    actualizar(estado) {
      for (const [id, boton] of botones) {
        const activo = id === estado.elementoSeleccionado;
        boton.classList.toggle('terreno--activo', activo);
        boton.setAttribute('aria-pressed', String(activo));
      }
    },
  };
}
