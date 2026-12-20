/**
 * Panel de la imagen de calco.
 */

import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {ReturnType<import('../../estado/acciones/accionesFondo.js').crearAccionesFondo>} opciones.accionesFondo
 * @param {ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>} opciones.accionesEditor
 * @param {(archivo:File)=>void} opciones.alCargarArchivo
 * @param {()=>void} opciones.alUsarTablero
 */
export function crearPanelFondo({
  contenedor,
  accionesFondo,
  accionesEditor,
  alCargarArchivo,
  alUsarTablero,
}) {
  return {
    /**
     * @param {import('../../estado/almacen.js').EstadoAplicacion} estado
     */
    actualizar(estado) {
      contenedor.replaceChildren();
      contenedor.append(crear('h2', { clase: 'panel-titulo', texto: 'Fondo de calco' }));

      const mapa = estado.mapa;

      if (!mapa) {
        contenedor.append(
          crear('p', { clase: 'texto-sutil', texto: 'Crea un mapa para añadir una imagen de referencia.' }),
        );
        return;
      }

      const fondo = mapa.fondo;
      const tieneImagen = Boolean(fondo.imagen);

      const selectorArchivo = crear('input', {
        clase: 'entrada-archivo',
        tipo: 'file',
        atributos: { accept: 'image/*' },
        ariaLabel: 'Cargar imagen de fondo',
        on: {
          change: (evento) => {
            const archivo = evento.target.files?.[0];

            if (archivo) {
              alCargarArchivo(archivo);
            }

            evento.target.value = '';
          },
        },
      });

      contenedor.append(
        crear(
          'div',
          { clase: 'botones-linea' },
          crear('button', {
            clase: 'boton boton--pequeno boton--primario',
            tipo: 'button',
            texto: 'Tablero escaneado',
            titulo: 'Usar Recurso/imagenes/Base_completa.webp',
            on: { click: alUsarTablero },
          }),
          crear(
            'label',
            { clase: 'boton boton--pequeno etiqueta-archivo' },
            'Cargar imagen',
            selectorArchivo,
          ),
        ),
      );

      if (!tieneImagen) {
        contenedor.append(
          crear('p', {
            clase: 'texto-sutil texto-bloque',
            texto:
              'Superpón una imagen con opacidad ajustable para repintar el mapa encima. La imagen se guarda dentro de la plantilla.',
          }),
        );
        return;
      }

      const salidaOpacidad = crear('span', {
        clase: 'salida-rango',
        texto: `${Math.round(fondo.opacidad * 100)} %`,
      });
      const salidaEscala = crear('span', {
        clase: 'salida-rango',
        texto: `${fondo.anchoCeldas.toFixed(1)} casillas`,
      });

      contenedor.append(
        crear(
          'div',
          { clase: 'info-fondo' },
          crear('strong', { texto: fondo.nombre || 'Imagen de fondo' }),
          crear('span', {
            clase: 'texto-sutil',
            texto: `${fondo.anchoOriginal} × ${fondo.altoOriginal} px · posición (${fondo.x.toFixed(1)}, ${fondo.y.toFixed(1)})`,
          }),
        ),
        crear(
          'label',
          { clase: 'casilla-capas casilla-capas--panel' },
          crear('input', {
            tipo: 'checkbox',
            checked: fondo.visible,
            on: {
              change: (evento) =>
                accionesFondo.cambiarVisibilidad(evento.target.checked, { registrar: true }),
            },
          }),
          crear('span', { texto: 'Mostrar fondo' }),
        ),
        crear(
          'label',
          { clase: 'campo-grupo' },
          crear('span', { clase: 'campo-etiqueta-linea' }, 'Opacidad', salidaOpacidad),
          crear('input', {
            clase: 'rango',
            tipo: 'range',
            valor: Math.round(fondo.opacidad * 100),
            min: 0,
            max: 100,
            step: 1,
            ariaLabel: 'Opacidad del fondo',
            on: {
              input: (evento) => {
                salidaOpacidad.textContent = `${evento.target.value} %`;
              },
              change: (evento) =>
                accionesFondo.cambiarOpacidad(Number(evento.target.value) / 100, {
                  registrar: true,
                }),
            },
          }),
        ),
        crear(
          'label',
          { clase: 'campo-grupo' },
          crear('span', { clase: 'campo-etiqueta-linea' }, 'Escala', salidaEscala),
          crear('input', {
            clase: 'rango',
            tipo: 'range',
            valor: fondo.anchoCeldas,
            min: 1,
            max: Math.max(40, mapa.ancho * 2, Math.ceil(fondo.anchoCeldas)),
            step: 0.5,
            ariaLabel: 'Ancho del fondo en casillas',
            on: {
              input: (evento) => {
                salidaEscala.textContent = `${Number(evento.target.value).toFixed(1)} casillas`;
              },
              change: (evento) =>
                accionesFondo.cambiarEscala(Number(evento.target.value), { registrar: true }),
            },
          }),
        ),
        crear(
          'div',
          { clase: 'botones-linea' },
          crear('button', {
            clase: 'boton boton--pequeno',
            tipo: 'button',
            texto: 'Mover fondo',
            titulo: 'Activa la herramienta para arrastrar el fondo (F)',
            on: { click: () => accionesEditor.seleccionarHerramienta('moverFondo') },
          }),
          crear('button', {
            clase: 'boton boton--pequeno',
            tipo: 'button',
            texto: 'Recentrar',
            on: { click: () => accionesFondo.recentrar({ registrar: true }) },
          }),
          crear('button', {
            clase: 'boton boton--pequeno boton--peligro-suave',
            tipo: 'button',
            texto: 'Quitar',
            on: { click: () => accionesFondo.quitarImagen() },
          }),
        ),
        crear('p', {
          clase: 'nota-paleta',
          texto: 'Consejo: baja la opacidad al 35–50 % para repintar los terrenos encima del tablero escaneado.',
        }),
      );
    },
  };
}
