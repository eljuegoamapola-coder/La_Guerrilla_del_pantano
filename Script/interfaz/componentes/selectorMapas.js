/**
 * Selector de mapa del modo juego.
 * Muestra la biblioteca local y permite importar un JSON o cargar el ejemplo.
 * No permite editar ni eliminar plantillas: solo elegir una para jugar.
 */

import { formatearFecha } from '../../utilidades/formato.js';
import { crear, vaciar } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {(id:string)=>void} opciones.alElegirGuardada
 * @param {()=>void} opciones.alImportar
 * @param {()=>void} opciones.alCargarEjemplo
 */
export function crearSelectorMapas({
  contenedor,
  alElegirGuardada,
  alImportar,
  alCargarEjemplo,
}) {
  /**
   * @param {Array<{id:string, nombre:string, ancho:number, alto:number, actualizado:string}>} plantillas
   * @param {string|null} avisoAlmacen
   */
  function mostrar(plantillas, avisoAlmacen = null) {
    vaciar(contenedor);

    const lista = crear('div', { clase: 'lista-plantillas' });

    if (plantillas.length === 0) {
      lista.append(
        crear(
          'div',
          { clase: 'estado-lista' },
          crear('p', { texto: 'Todavía no hay plantillas guardadas en este navegador.' }),
          crear('p', {
            clase: 'texto-sutil',
            texto: 'Puedes importar un archivo JSON o cargar la plantilla de ejemplo para jugar.',
          }),
        ),
      );
    } else {
      for (const plantilla of plantillas) {
        lista.append(
          crear(
            'article',
            { clase: 'fila-plantilla' },
            crear(
              'div',
              { clase: 'fila-plantilla__datos' },
              crear('strong', { texto: plantilla.nombre }),
              crear('span', {
                clase: 'texto-sutil',
                texto: `${plantilla.ancho} × ${plantilla.alto} · ${formatearFecha(plantilla.actualizado)}`,
              }),
            ),
            crear(
              'div',
              { clase: 'fila-plantilla__acciones' },
              crear('button', {
                clase: 'boton boton--pequeno boton--primario',
                tipo: 'button',
                texto: 'Jugar',
                ariaLabel: `Jugar con ${plantilla.nombre}`,
                on: { click: () => alElegirGuardada(plantilla.id) },
              }),
            ),
          ),
        );
      }
    }

    const tarjeta = crear(
      'div',
      { clase: 'tarjeta-juego' },
      crear(
        'div',
        { clase: 'panel-encabezado' },
        crear('h2', { clase: 'tarjeta-juego__titulo', texto: 'Biblioteca de plantillas' }),
        crear('span', {
          clase: 'texto-sutil',
          texto: plantillas.length === 1 ? '1 mapa' : `${plantillas.length} mapas`,
        }),
      ),
      avisoAlmacen
        ? crear('p', { clase: 'aviso-item aviso-item--error', texto: avisoAlmacen })
        : null,
      lista,
      crear(
        'div',
        { clase: 'selector-acciones' },
        crear('button', {
          clase: plantillas.length === 0 ? 'boton boton--primario' : 'boton',
          tipo: 'button',
          texto: 'Cargar ejemplo',
          on: { click: alCargarEjemplo },
        }),
        crear('button', {
          clase: 'boton',
          tipo: 'button',
          texto: 'Importar JSON',
          on: { click: alImportar },
        }),
      ),
      crear('p', {
        clase: 'formulario__ayuda',
        texto: 'El mapa se abre en modo solo lectura: jugar nunca modifica la plantilla guardada ni la sesión del editor.',
      }),
    );

    contenedor.append(tarjeta);
  }

  return { mostrar };
}
