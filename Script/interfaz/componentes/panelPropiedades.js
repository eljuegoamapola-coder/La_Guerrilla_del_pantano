/**
 * Panel de propiedades del mapa y del cuadrante seleccionado.
 */

import { MARCADOR_SPAWN, obtenerTerreno } from '../../dominio/constantes/terrenos.js';
import { obtenerInfoCasilla } from '../../estado/selectores.js';
import { formatearNumero } from '../../utilidades/formato.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {ReturnType<import('../../estado/almacen.js').crearAlmacen>} opciones.almacen
 * @param {ReturnType<import('../../estado/acciones/accionesMapa.js').crearAccionesMapa>} opciones.accionesMapa
 * @param {ReturnType<import('../../estado/acciones/accionesCuadrantes.js').crearAccionesCuadrantes>} opciones.accionesCuadrantes
 * @param {ReturnType<import('../../estado/acciones/accionesSpawns.js').crearAccionesSpawns>} opciones.accionesSpawns
 * @param {ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>} opciones.accionesEditor
 * @param {ReturnType<import('../../estado/selectores.js').obtenerCuadranteSeleccionado>} opciones.obtenerCuadranteSeleccionado
 * @param {(mensaje:string)=>void} opciones.alAvisar
 * @param {(idCuadrante:string)=>void} opciones.alEliminarCuadrante
 */
export function crearPanelPropiedades({
  contenedor,
  almacen,
  accionesMapa,
  accionesCuadrantes,
  accionesSpawns,
  accionesEditor,
  obtenerCuadranteSeleccionado,
  alAvisar,
  alEliminarCuadrante,
}) {
  function campoNumero(etiqueta, valor, opciones = {}) {
    return crear(
      'label',
      { clase: 'campo-grupo campo-grupo--compacto' },
      crear('span', { clase: 'campo-etiqueta', texto: etiqueta }),
      crear('input', {
        clase: 'campo',
        tipo: 'number',
        valor,
        min: opciones.min ?? 0,
        max: opciones.max ?? 999,
        step: 1,
        ariaLabel: etiqueta,
        on: {
          change: (evento) => {
            if (String(evento.target.value).trim() === '') {
              actualizar(almacen.obtenerEstado());
              return;
            }

            opciones.onChange(evento);
          },
        },
      }),
    );
  }

  function contarSpawn(cuadrante, mapa) {
    let total = 0;

    for (let y = cuadrante.y; y < cuadrante.y + cuadrante.alto; y += 1) {
      for (let x = cuadrante.x; x < cuadrante.x + cuadrante.ancho; x += 1) {
        if (mapa.casillasSpawn?.[y * mapa.ancho + x] === true) {
          total += 1;
        }
      }
    }

    return total;
  }

  function crearBloqueCasilla(estado) {
    const casilla = estado.casillaSeleccionada;

    if (!casilla) {
      if (estado.herramienta === 'seleccion') {
        return crear(
          'div',
          { clase: 'bloque-propiedades bloque-propiedades--vacio' },
          crear('h3', { clase: 'panel-subtitulo', texto: 'Casilla seleccionada' }),
          crear('p', {
            clase: 'texto-sutil',
            texto: 'Haz clic en una casilla del mapa para verla y editarla aquí.',
          }),
        );
      }

      return null;
    }

    const info = obtenerInfoCasilla(estado, casilla.x, casilla.y);

    if (!info) {
      return null;
    }

    const esSpawn = info.esSpawn;
    const tieneCuadrante = info.cuadrante !== null;
    const identificador = esSpawn
      ? `${info.numeroCuadrante ?? '—'}.${info.numeroCasillaSpawn ?? '—'}`
      : null;

    const hijos = [
      crear(
        'div',
        { clase: 'panel-subtitulo-linea' },
        crear('h3', { clase: 'panel-subtitulo', texto: 'Casilla seleccionada' }),
        identificador
          ? crear('span', {
              clase: 'chip-color',
              atributos: {
                style: `background:${MARCADOR_SPAWN.color};color:${MARCADOR_SPAWN.colorTexto}`,
              },
              texto: identificador,
            })
          : null,
      ),
      crear(
        'div',
        { clase: 'datos-mapa' },
        crear(
          'span',
          {},
          'Posición: ',
          crear('strong', { texto: `(${casilla.x}, ${casilla.y})` }),
        ),
        crear(
          'span',
          {},
          'Terreno: ',
          crear('strong', { texto: info.terreno?.nombre ?? '—' }),
        ),
        crear(
          'span',
          {},
          'Cuadrante: ',
          crear('strong', {
            texto: info.cuadrante
              ? `${info.cuadrante.nombre} (n.º ${info.numeroCuadrante})`
              : 'Sin cuadrante',
          }),
        ),
      ),
    ];

    if (esSpawn) {
      hijos.push(
        crear(
          'label',
          { clase: 'campo-grupo' },
          crear('span', { clase: 'campo-etiqueta', texto: 'Número de casilla' }),
          crear('input', {
            clase: 'campo',
            tipo: 'number',
            valor: info.numeroCasillaSpawn ?? '',
            min: 1,
            max: 999,
            step: 1,
            placeholder: '—',
            ariaLabel: 'Número de casilla de spawn',
            atributos: tieneCuadrante ? {} : { disabled: 'disabled' },
            on: {
              change: (evento) => {
                const valor = evento.target.value.trim();

                if (valor === '') {
                  alAvisar('El número de casilla no puede estar vacío.');
                  actualizar(almacen.obtenerEstado());
                  return;
                }

                const numero = Number(valor);
                const resultado = accionesSpawns.actualizarNumeroCasilla(
                  casilla.x,
                  casilla.y,
                  numero,
                );

                if (!resultado.ok) {
                  alAvisar(resultado.error);
                  actualizar(almacen.obtenerEstado());
                }
              },
            },
          }),
        ),
      );

      if (!tieneCuadrante) {
        hijos.push(
          crear('span', {
            clase: 'texto-aviso',
            texto: 'Sin cuadrante: esta casilla no se puede numerar todavía.',
          }),
        );
      }

      hijos.push(
        crear('button', {
          clase: 'boton boton--pequeno boton--fantasma',
          tipo: 'button',
          texto: 'Quitar spawn (conserva el terreno)',
          on: {
            click: () =>
              accionesMapa.quitarSpawns([{ x: casilla.x, y: casilla.y }], {
                registrar: true,
              }),
          },
        }),
      );
    } else {
      hijos.push(
        crear('p', {
          clase: 'texto-sutil',
          texto: 'Esta casilla no tiene spawn; usa la paleta para añadirlo.',
        }),
      );
    }

    hijos.push(
      crear(
        'div',
        { clase: 'botones-linea' },
        crear('button', {
          clase: 'boton boton--pequeno boton--fantasma',
          tipo: 'button',
          texto: 'Quitar selección',
          on: { click: () => accionesEditor.limpiarSeleccion() },
        }),
      ),
    );

    return crear('div', { clase: 'bloque-propiedades' }, ...hijos);
  }

  function actualizar(estado) {
    contenedor.replaceChildren();

    const mapa = estado.mapa;

    contenedor.append(
      crear('h2', { clase: 'panel-titulo', texto: 'Propiedades' }),
    );

    if (!mapa) {
      contenedor.append(
        crear('p', { clase: 'texto-sutil', texto: 'No hay ninguna plantilla abierta.' }),
      );
      return;
    }

    contenedor.append(
      crear(
        'div',
        { clase: 'bloque-propiedades' },
        crear('h3', { clase: 'panel-subtitulo', texto: 'Plantilla' }),
        crear(
          'label',
          { clase: 'campo-grupo' },
          crear('span', { clase: 'campo-etiqueta', texto: 'Nombre' }),
          crear('input', {
            clase: 'campo',
            tipo: 'text',
            valor: mapa.nombre,
            ariaLabel: 'Nombre de la plantilla',
            on: {
              change: (evento) => {
                if (!accionesMapa.renombrar(evento.target.value)) {
                  alAvisar('El nombre de la plantilla no puede estar vacío.');
                  actualizar(almacen.obtenerEstado());
                }
              },
            },
          }),
        ),
        crear(
          'label',
          { clase: 'campo-grupo' },
          crear('span', { clase: 'campo-etiqueta', texto: 'Descripción' }),
          crear('textarea', {
            clase: 'campo campo--area',
            valor: mapa.descripcion,
            ariaLabel: 'Descripción de la plantilla',
            on: {
              change: (evento) => accionesMapa.actualizarDescripcion(evento.target.value),
            },
          }),
        ),
        crear(
          'div',
          { clase: 'datos-mapa' },
          crear(
            'span',
            {},
            crear('strong', { texto: `${mapa.ancho} × ${mapa.alto}` }),
            ' casillas',
          ),
          crear(
            'span',
            {},
            crear('strong', { texto: formatearNumero(mapa.cuadrantes.length) }),
            ' cuadrantes',
          ),
          crear(
            'span',
            {},
            'Base: ',
            crear('strong', { texto: obtenerTerreno(mapa.terrenoBase)?.nombre ?? mapa.terrenoBase }),
          ),
        ),
      ),
    );

    const bloqueCasilla = crearBloqueCasilla(estado);

    if (bloqueCasilla) {
      contenedor.append(bloqueCasilla);
    }

    const cuadrante = obtenerCuadranteSeleccionado(estado);

    if (!cuadrante) {
      contenedor.append(
        crear(
          'div',
          { clase: 'bloque-propiedades bloque-propiedades--vacio' },
          crear('h3', { clase: 'panel-subtitulo', texto: 'Cuadrante' }),
          crear('p', {
            clase: 'texto-sutil',
            texto:
              'Selecciona un cuadrante en la lista o dibuja uno nuevo para editar su nombre, color, posición y número de spawn.',
          }),
        ),
      );
      return;
    }

    const spawns = contarSpawn(cuadrante, mapa);

    const actualizarCuadrante = (cambios) => {
      const resultado = accionesCuadrantes.actualizar(cuadrante.id, cambios);

      if (!resultado.ok) {
        alAvisar(resultado.error);
        actualizar(almacen.obtenerEstado());
      }
    };

    contenedor.append(
      crear(
        'div',
        { clase: 'bloque-propiedades' },
        crear(
          'div',
          { clase: 'panel-subtitulo-linea' },
          crear('h3', { clase: 'panel-subtitulo', texto: 'Cuadrante seleccionado' }),
          crear('span', {
            clase: 'chip-color',
            atributos: { style: `background: ${cuadrante.color}` },
          }),
        ),
        crear(
          'label',
          { clase: 'campo-grupo' },
          crear('span', { clase: 'campo-etiqueta', texto: 'Nombre' }),
          crear('input', {
            clase: 'campo',
            tipo: 'text',
            valor: cuadrante.nombre,
            ariaLabel: 'Nombre del cuadrante',
            on: {
              change: (evento) => {
                if (!evento.target.value.trim()) {
                  alAvisar('El nombre del cuadrante no puede estar vacío.');
                  actualizar(almacen.obtenerEstado());
                  return;
                }

                actualizarCuadrante({ nombre: evento.target.value });
              },
            },
          }),
        ),
        crear(
          'div',
          { clase: 'campos-linea' },
          crear(
            'label',
            { clase: 'campo-grupo campo-grupo--compacto' },
            crear('span', { clase: 'campo-etiqueta', texto: 'Color' }),
            crear('input', {
              clase: 'campo campo--color',
              tipo: 'color',
              valor: cuadrante.color,
              ariaLabel: 'Color del cuadrante',
              on: { change: (evento) => actualizarCuadrante({ color: evento.target.value }) },
            }),
          ),
          crear(
            'label',
            { clase: 'campo-grupo campo-grupo--compacto' },
            crear('span', { clase: 'campo-etiqueta', texto: 'Grupo spawn' }),
            crear('input', {
              clase: 'campo',
              tipo: 'number',
              valor: cuadrante.numeroSpawn ?? '',
              min: 0,
              max: 999,
              step: 1,
              placeholder: '—',
              ariaLabel: 'Número de grupo de spawn',
              on: {
                change: (evento) => {
                  const valor = evento.target.value.trim();
                  actualizarCuadrante({
                    numeroSpawn: valor === '' ? null : Number(valor),
                  });
                },
              },
            }),
          ),
        ),
        crear(
          'div',
          { clase: 'campos-cuadricula' },
          campoNumero('X', cuadrante.x, {
            min: 0,
            max: mapa.ancho - 1,
            onChange: (evento) => actualizarCuadrante({ x: Number(evento.target.value) }),
          }),
          campoNumero('Y', cuadrante.y, {
            min: 0,
            max: mapa.alto - 1,
            onChange: (evento) => actualizarCuadrante({ y: Number(evento.target.value) }),
          }),
          campoNumero('Ancho', cuadrante.ancho, {
            min: 1,
            max: mapa.ancho,
            onChange: (evento) => actualizarCuadrante({ ancho: Number(evento.target.value) }),
          }),
          campoNumero('Alto', cuadrante.alto, {
            min: 1,
            max: mapa.alto,
            onChange: (evento) => actualizarCuadrante({ alto: Number(evento.target.value) }),
          }),
        ),
        crear(
          'div',
          { clase: 'aviso-cuadrante' },
          crear('span', {
            texto: `${spawns} ${spawns === 1 ? 'casilla de spawn' : 'casillas de spawn'}`,
          }),
          cuadrante.numeroSpawn === null && spawns > 0
            ? crear('strong', {
                clase: 'texto-aviso',
                texto: 'Asigna un número de grupo',
              })
            : null,
        ),
        crear(
          'div',
          { clase: 'botones-linea' },
          crear('button', {
            clase: 'boton boton--pequeno',
            tipo: 'button',
            texto: 'Dividir ↔',
            titulo: 'Dividir el cuadrante en dos mitades verticales',
            on: {
              click: () => {
                const resultado = accionesCuadrantes.dividir(cuadrante.id, 'vertical');
                if (!resultado.ok) {
                  alAvisar(resultado.error);
                }
              },
            },
          }),
          crear('button', {
            clase: 'boton boton--pequeno',
            tipo: 'button',
            texto: 'Dividir ↕',
            titulo: 'Dividir el cuadrante en dos mitades horizontales',
            on: {
              click: () => {
                const resultado = accionesCuadrantes.dividir(cuadrante.id, 'horizontal');
                if (!resultado.ok) {
                  alAvisar(resultado.error);
                }
              },
            },
          }),
          crear('button', {
            clase: 'boton boton--pequeno boton--peligro-suave',
            tipo: 'button',
            texto: 'Eliminar',
            on: { click: () => alEliminarCuadrante(cuadrante.id) },
          }),
        ),
      ),
    );
  }

  return { actualizar };
}
