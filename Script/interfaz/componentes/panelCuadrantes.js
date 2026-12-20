/**
 * Panel de cuadrantes: listado, cobertura y accesos rápidos.
 */

import { calcularCobertura } from '../../dominio/reglas/cuadrantes.js';
import { formatearPorcentaje } from '../../utilidades/formato.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>} opciones.acciones
 * @param {()=>void} opciones.alGenerarRejilla
 */
export function crearPanelCuadrantes({ contenedor, acciones, alGenerarRejilla }) {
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
          crear('h2', { clase: 'panel-titulo', texto: 'Cuadrantes' }),
          crear('span', {
            clase: 'contador',
            texto: mapa ? String(mapa.cuadrantes.length) : '0',
          }),
        ),
      );

      if (!mapa) {
        contenedor.append(
          crear('p', { clase: 'texto-sutil', texto: 'Crea un mapa para empezar a dividirlo.' }),
        );
        return;
      }

      const cobertura = calcularCobertura(mapa);
      const cubiertas = cobertura.total - cobertura.sinCubrir;
      const porcentaje = cobertura.total > 0 ? (cubiertas / cobertura.total) * 100 : 0;
      const completa = cobertura.sinCubrir === 0 && cobertura.solapadas === 0;

      contenedor.append(
        crear(
          'div',
          { clase: 'resumen-cobertura' },
          crear(
            'div',
            { clase: 'resumen-cobertura__linea' },
            crear('span', { texto: 'Cobertura del mapa' }),
            crear('strong', {
              clase: completa ? 'texto-exito' : 'texto-aviso',
              texto: formatearPorcentaje(porcentaje),
            }),
          ),
          crear(
            'div',
            { clase: 'barra-progreso' },
            crear('span', {
              clase: `barra-progreso__relleno${completa ? ' barra-progreso__relleno--ok' : ''}`,
              atributos: { style: `width: ${Math.min(100, porcentaje)}%` },
            }),
          ),
          crear('span', {
            clase: 'texto-sutil',
            texto: completa
              ? 'Todas las casillas tienen un único cuadrante.'
              : `${cobertura.sinCubrir} sin cubrir · ${cobertura.solapadas} en solape`,
          }),
        ),
        crear(
          'div',
          { clase: 'botones-linea' },
          crear('button', {
            clase: 'boton boton--pequeno boton--primario',
            tipo: 'button',
            texto: 'Dibujar cuadrante',
            titulo: 'Activa la herramienta de cuadrante (C) y arrastra sobre el mapa',
            on: { click: () => acciones.seleccionarHerramienta('cuadrante') },
          }),
          crear('button', {
            clase: 'boton boton--pequeno',
            tipo: 'button',
            texto: 'Generar rejilla',
            on: { click: alGenerarRejilla },
          }),
        ),
      );

      if (mapa.cuadrantes.length === 0) {
        contenedor.append(
          crear('p', {
            clase: 'texto-sutil texto-bloque',
            texto:
              'Aún no hay cuadrantes. Puedes dibujarlos a mano o generar una rejilla completa y ajustarla después.',
          }),
        );
        return;
      }

      const lista = crear('div', { clase: 'lista-cuadrantes' });

      for (const [indice, cuadrante] of mapa.cuadrantes.entries()) {
        const seleccionado = cuadrante.id === estado.cuadranteSeleccionado;

        lista.append(
          crear(
            'button',
            {
              clase: ['cuadrante-item', seleccionado ? 'cuadrante-item--activo' : ''],
              tipo: 'button',
              titulo: 'Seleccionar cuadrante para editar sus propiedades',
              on: { click: () => acciones.seleccionarCuadrante(cuadrante.id) },
            },
            crear('span', {
              clase: 'cuadrante-item__color',
              atributos: { style: `background: ${cuadrante.color}` },
            }),
            crear(
              'span',
              { clase: 'cuadrante-item__texto' },
              crear('strong', { texto: `#${indice + 1} · ${cuadrante.nombre}` }),
              crear('span', {
                clase: 'texto-sutil',
                texto: `${cuadrante.ancho} × ${cuadrante.alto} · (${cuadrante.x}, ${cuadrante.y})`,
              }),
            ),
            crear('span', {
              clase: 'cuadrante-item__grupo',
              atributos: { style: `border-color: ${cuadrante.color}` },
              texto: cuadrante.numeroSpawn === null ? 'G—' : `G${cuadrante.numeroSpawn}`,
            }),
          ),
        );
      }

      contenedor.append(lista);
    },
  };
}
