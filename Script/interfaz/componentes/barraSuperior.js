/**
 * Barra superior: acciones de archivo, historial, capas y zoom.
 */

import { formatearPorcentaje } from '../../utilidades/formato.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {ReturnType<import('../lienzo/renderizador.js').crearRenderizador>} opciones.renderizador
 * @param {{editor:ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>,mapa:ReturnType<import('../../estado/acciones/accionesMapa.js').crearAccionesMapa>}} opciones.acciones
 * @param {{nuevo:()=>void, abrir:()=>void, guardar:()=>void, exportar:()=>void, importar:()=>void}} opciones.accionesArchivo
 */
export function crearBarraSuperior({
  contenedor,
  renderizador,
  acciones,
  accionesArchivo,
}) {
  const btnDeshacer = crear('button', {
    clase: 'boton boton--icono',
    tipo: 'button',
    texto: '↶',
    titulo: 'Deshacer (Ctrl+Z)',
    ariaLabel: 'Deshacer',
    on: { click: () => acciones.mapa.deshacer() },
  });

  const btnRehacer = crear('button', {
    clase: 'boton boton--icono',
    tipo: 'button',
    texto: '↷',
    titulo: 'Rehacer (Ctrl+Shift+Z)',
    ariaLabel: 'Rehacer',
    on: { click: () => acciones.mapa.rehacer() },
  });

  const btnGuardar = crear('button', {
    clase: 'boton boton--primario',
    tipo: 'button',
    texto: 'Guardar',
    titulo: 'Guardar la plantilla en este navegador',
    on: { click: accionesArchivo.guardar },
  });

  const btnExportar = crear('button', {
    clase: 'boton',
    tipo: 'button',
    texto: 'Exportar',
    titulo: 'Descargar la plantilla como JSON',
    on: { click: accionesArchivo.exportar },
  });

  const casillaCuadricula = crear('input', {
    tipo: 'checkbox',
    ariaLabel: 'Mostrar cuadrícula',
    on: { change: (evento) => acciones.editor.alternarCuadricula(evento.target.checked) },
  });
  const casillaCobertura = crear('input', {
    tipo: 'checkbox',
    ariaLabel: 'Mostrar avisos de cobertura',
    on: { change: (evento) => acciones.editor.alternarCobertura(evento.target.checked) },
  });

  const nivelZoom = crear('span', { clase: 'nivel-zoom', texto: '100 %' });

  const marca = crear(
    'div',
    { clase: 'marca' },
    crear('span', { clase: 'marca__icono', texto: '🐸', atributos: { 'aria-hidden': 'true' } }),
    crear(
      'div',
      { clase: 'marca__texto' },
      crear('h1', { clase: 'marca__titulo', texto: 'La Guerrilla del pantano' }),
      crear('span', { clase: 'marca__subtitulo', texto: 'Editor de mapas' }),
    ),
  );

  const barra = crear(
    'header',
    { clase: 'barra-superior' },
    marca,
    crear(
      'div',
      { clase: 'barra-superior__acciones' },
      crear(
        'div',
        { clase: 'grupo-acciones' },
        crear('button', {
          clase: 'boton',
          tipo: 'button',
          texto: 'Nuevo',
          on: { click: accionesArchivo.nuevo },
        }),
        crear('button', {
          clase: 'boton',
          tipo: 'button',
          texto: 'Abrir',
          on: { click: accionesArchivo.abrir },
        }),
        btnGuardar,
      ),
      crear(
        'div',
        { clase: 'grupo-acciones' },
        crear('button', {
          clase: 'boton boton--fantasma',
          tipo: 'button',
          texto: 'Importar',
          on: { click: accionesArchivo.importar },
        }),
        btnExportar,
      ),
      crear('div', { clase: 'grupo-acciones' }, btnDeshacer, btnRehacer),
      crear(
        'div',
        { clase: 'grupo-acciones grupo-acciones--capas' },
        crear(
          'label',
          { clase: 'casilla-capas' },
          casillaCuadricula,
          crear('span', { texto: 'Cuadrícula' }),
        ),
        crear(
          'label',
          { clase: 'casilla-capas' },
          casillaCobertura,
          crear('span', { texto: 'Cobertura' }),
        ),
      ),
    ),
    crear(
      'div',
      { clase: 'controles-vista' },
      crear('button', {
        clase: 'boton boton--icono',
        tipo: 'button',
        texto: '−',
        titulo: 'Alejar',
        ariaLabel: 'Alejar',
        on: { click: () => renderizador.alejar() },
      }),
      nivelZoom,
      crear('button', {
        clase: 'boton boton--icono',
        tipo: 'button',
        texto: '+',
        titulo: 'Acercar',
        ariaLabel: 'Acercar',
        on: { click: () => renderizador.acercar() },
      }),
      crear('button', {
        clase: 'boton boton--pequeno',
        tipo: 'button',
        texto: 'Encajar',
        titulo: 'Encajar el mapa en la vista (0)',
        on: { click: () => renderizador.encajar() },
      }),
    ),
  );

  contenedor.append(barra);

  return {
    /**
     * @param {import('../../estado/almacen.js').EstadoAplicacion} estado
     */
    actualizar(estado) {
      const hayMapa = Boolean(estado.mapa);
      btnDeshacer.disabled = estado.historial.pasado.length === 0;
      btnRehacer.disabled = estado.historial.futuro.length === 0;
      btnGuardar.disabled = !hayMapa;
      btnExportar.disabled = !hayMapa;
      casillaCuadricula.checked = estado.mostrarCuadricula;
      casillaCobertura.checked = estado.mostrarCobertura;
    },

    /**
     * @param {number} escala
     */
    actualizarZoom(escala) {
      nivelZoom.textContent = formatearPorcentaje(escala * 100);
    },
  };
}
