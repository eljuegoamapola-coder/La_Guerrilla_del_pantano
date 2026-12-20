/**
 * Panel de validación de la plantilla.
 */

import { evaluarMapa } from '../../dominio/servicios/validacionMapa.js';
import { formatearPorcentaje } from '../../utilidades/formato.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 */
export function crearPanelValidacion({ contenedor }) {
  return {
    /**
     * @param {import('../../estado/almacen.js').EstadoAplicacion} estado
     */
    actualizar(estado) {
      contenedor.replaceChildren();

      const mapa = estado.mapa;

      contenedor.append(
        crear(
          'div',
          { clase: 'panel-encabezado' },
          crear('h2', { clase: 'panel-titulo', texto: 'Validación' }),
        ),
      );

      if (!mapa) {
        contenedor.append(
          crear('p', { clase: 'texto-sutil', texto: 'Sin mapa no hay nada que validar.' }),
        );
        return;
      }

      const evaluacion = evaluarMapa(mapa);
      const cobertura = evaluacion.cobertura;
      const cubiertas = cobertura.total - cobertura.sinCubrir;
      const porcentaje = cobertura.total > 0 ? (cubiertas / cobertura.total) * 100 : 0;

      contenedor.append(
        crear(
          'div',
          {
            clase: [
              'estado-validacion',
              evaluacion.valido ? 'estado-validacion--ok' : 'estado-validacion--error',
            ],
          },
          crear('span', {
            clase: 'estado-validacion__icono',
            texto: evaluacion.valido ? '✓' : '!',
          }),
          crear(
            'div',
            {},
            crear('strong', {
              texto: evaluacion.valido
                ? 'Plantilla lista para exportar'
                : 'Hay que corregir la cobertura',
            }),
            crear('span', {
              clase: 'texto-sutil',
              texto: `${formatearPorcentaje(porcentaje)} del mapa cubierto`,
            }),
          ),
        ),
      );

      if (evaluacion.errores.length > 0) {
        contenedor.append(
          crear(
            'ul',
            { clase: 'lista-avisos lista-avisos--error' },
            ...evaluacion.errores.map((mensaje) => crear('li', { texto: mensaje })),
          ),
        );
      }

      if (evaluacion.advertencias.length > 0) {
        contenedor.append(
          crear(
            'ul',
            { clase: 'lista-avisos lista-avisos--aviso' },
            ...evaluacion.advertencias.map((mensaje) => crear('li', { texto: mensaje })),
          ),
        );
      }

      if (evaluacion.spawns.total > 0) {
        const grupos = [...evaluacion.spawns.grupos.entries()];

        contenedor.append(
          crear(
            'div',
            { clase: 'resumen-spawns' },
            crear(
              'div',
              { clase: 'resumen-spawns__linea' },
              crear('span', { texto: 'Spawns de cigüeña' }),
              crear('strong', { texto: String(evaluacion.spawns.total) }),
            ),
            grupos.length > 0
              ? crear(
                  'div',
                  { clase: 'chips-grupos' },
                  ...grupos.map(([numero, cantidad]) =>
                    crear('span', {
                      clase: 'chip-grupo',
                      texto: `G${numero} · ${cantidad}`,
                    }),
                  ),
                )
              : crear('span', {
                  clase: 'texto-sutil',
                  texto: 'Sin grupos con número asignado.',
                }),
          ),
        );
      }

      contenedor.append(
        crear('p', {
          clase: 'nota-paleta',
          texto:
            'Los avisos de cobertura no impiden autoguardar el borrador. Al exportar se pedirá confirmación si quedan errores.',
        }),
      );
    },
  };
}
