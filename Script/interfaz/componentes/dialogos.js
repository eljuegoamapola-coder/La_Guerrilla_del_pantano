/**
 * Diálogos modales construidos con el elemento nativo <dialog>.
 */

import { formatearFecha } from '../../utilidades/formato.js';
import { TERRENOS, TERRENO_POR_DEFECTO } from '../../dominio/constantes/terrenos.js';
import { crear, opcion } from '../utilidadesDom.js';

/**
 * @param {string} titulo
 * @param {Node|string} contenido
 * @returns {{dialogo:HTMLDialogElement, cuerpo:HTMLElement, cerrar:(valor:any)=>void, resultado:Promise<any>, botones:HTMLElement}}
 */
function crearBase(titulo, contenido) {
  const cuerpo = crear('div', { clase: 'dialogo__cuerpo' });
  const botones = crear('div', { clase: 'dialogo__acciones' });
  const dialogo = crear(
    'dialog',
    { clase: 'dialogo' },
    crear(
      'div',
      { clase: 'dialogo__cabecera' },
      crear('h2', { clase: 'dialogo__titulo', texto: titulo }),
      crear('button', {
        clase: 'dialogo__cerrar',
        tipo: 'button',
        texto: '×',
        ariaLabel: 'Cerrar',
        on: {
          click: () => cerrar(null),
        },
      }),
    ),
    cuerpo,
    botones,
  );

  let resuelto = false;
  /** @type {(valor:any)=>void} */
  let resolver = () => {};

  const resultado = new Promise((res) => {
    resolver = res;
  });

  function cerrar(valor) {
    if (resuelto) {
      return;
    }

    resuelto = true;

    if (dialogo.open) {
      dialogo.close();
    }

    dialogo.remove();
    resolver(valor);
  }

  dialogo.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    cerrar(null);
  });

  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) {
      cerrar(null);
    }
  });

  if (typeof contenido === 'string') {
    cuerpo.append(crear('p', { texto: contenido }));
  } else {
    cuerpo.append(contenido);
  }

  document.body.append(dialogo);
  dialogo.showModal();

  return { dialogo, cuerpo, cerrar, resultado, botones };
}

/**
 * @param {string} titulo
 * @param {string} mensaje
 * @param {{textoAceptar?:string, textoCancelar?:string, peligro?:boolean}} opciones
 * @returns {Promise<boolean>}
 */
export function dialogoConfirmar(titulo, mensaje, opciones = {}) {
  const { dialogo, botones, cerrar, resultado } = crearBase(
    titulo,
    crear('p', { clase: 'dialogo__texto', texto: mensaje }),
  );

  botones.append(
    crear('button', {
      clase: 'boton boton--fantasma',
      tipo: 'button',
      texto: opciones.textoCancelar ?? 'Cancelar',
      on: { click: () => cerrar(false) },
    }),
    crear('button', {
      clase: ['boton', opciones.peligro ? 'boton--peligro' : 'boton--primario'],
      tipo: 'button',
      texto: opciones.textoAceptar ?? 'Aceptar',
      on: { click: () => cerrar(true) },
    }),
  );

  dialogo.dataset.tipo = 'confirmar';
  return resultado.then((valor) => valor === true);
}

/**
 * Pide los datos de un mapa nuevo.
 * @returns {Promise<{nombre:string, ancho:number, alto:number, terrenoBase:string}|null>}
 */
export function dialogoNuevoMapa() {
  const formulario = crear('form', { clase: 'formulario', atributos: { novalidate: 'novalidate' } });
  const error = crear('p', { clase: 'formulario__error', atributos: { role: 'alert' } });
  error.hidden = true;

  const nombre = crear('input', {
    clase: 'campo',
    tipo: 'text',
    valor: 'Mapa sin título',
    placeholder: 'Nombre de la plantilla',
    ariaLabel: 'Nombre de la plantilla',
  });
  const ancho = crear('input', {
    clase: 'campo',
    tipo: 'number',
    valor: 16,
    min: 1,
    max: 100,
    ariaLabel: 'Ancho del mapa',
  });
  const alto = crear('input', {
    clase: 'campo',
    tipo: 'number',
    valor: 16,
    min: 1,
    max: 100,
    ariaLabel: 'Alto del mapa',
  });
  const terrenoBase = crear(
    'select',
    { clase: 'campo', ariaLabel: 'Terreno inicial' },
    ...TERRENOS.map((terreno) =>
      opcion(terreno.id, terreno.nombre, terreno.id === TERRENO_POR_DEFECTO),
    ),
  );

  formulario.append(
    crear(
      'label',
      { clase: 'campo-grupo' },
      crear('span', { clase: 'campo-etiqueta', texto: 'Nombre' }),
      nombre,
    ),
    crear(
      'div',
      { clase: 'campos-linea' },
      crear(
        'label',
        { clase: 'campo-grupo' },
        crear('span', { clase: 'campo-etiqueta', texto: 'Ancho (X)' }),
        ancho,
      ),
      crear(
        'label',
        { clase: 'campo-grupo' },
        crear('span', { clase: 'campo-etiqueta', texto: 'Alto (Y)' }),
        alto,
      ),
    ),
    crear(
      'label',
      { clase: 'campo-grupo' },
      crear('span', { clase: 'campo-etiqueta', texto: 'Terreno inicial' }),
      terrenoBase,
    ),
    crear(
      'p',
      { clase: 'formulario__ayuda' },
      'Entre 1 y 100 casillas por lado. El terreno inicial rellena todo el mapa y el borrador vuelve a él.',
    ),
    error,
  );

  const { dialogo, botones, cerrar, resultado } = crearBase('Nuevo mapa', formulario);

  botones.append(
    crear('button', {
      clase: 'boton boton--fantasma',
      tipo: 'button',
      texto: 'Cancelar',
      on: { click: () => cerrar(null) },
    }),
    crear('button', {
      clase: 'boton boton--primario',
      tipo: 'submit',
      texto: 'Crear mapa',
      atributos: { form: 'form-nuevo-mapa' },
    }),
  );

  formulario.id = 'form-nuevo-mapa';
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const valorAncho = Number(ancho.value);
    const valorAlto = Number(alto.value);

    if (
      !Number.isInteger(valorAncho) ||
      !Number.isInteger(valorAlto) ||
      valorAncho < 1 ||
      valorAlto < 1 ||
      valorAncho > 100 ||
      valorAlto > 100
    ) {
      error.textContent = 'El ancho y el alto deben ser enteros entre 1 y 100.';
      error.hidden = false;
      return;
    }

    cerrar({
      nombre: nombre.value.trim() || 'Mapa sin título',
      ancho: valorAncho,
      alto: valorAlto,
      terrenoBase: terrenoBase.value,
    });
  });

  setTimeout(() => nombre.focus(), 30);
  return resultado;
}

/**
 * Pide filas y columnas para generar una rejilla de cuadrantes.
 * @param {number} anchoMapa
 * @param {number} altoMapa
 * @returns {Promise<{filas:number, columnas:number}|null>}
 */
export function dialogoGenerarCuadrantes(anchoMapa, altoMapa) {
  const formulario = crear('form', { clase: 'formulario' });
  const error = crear('p', { clase: 'formulario__error', atributos: { role: 'alert' } });
  error.hidden = true;

  const filas = crear('input', {
    clase: 'campo',
    tipo: 'number',
    valor: 2,
    min: 1,
    max: altoMapa,
    ariaLabel: 'Número de filas',
  });
  const columnas = crear('input', {
    clase: 'campo',
    tipo: 'number',
    valor: 2,
    min: 1,
    max: anchoMapa,
    ariaLabel: 'Número de columnas',
  });

  formulario.append(
    crear(
      'p',
      { clase: 'dialogo__texto' },
      `Se sustituirán los cuadrantes actuales por una rejilla que cubra las ${anchoMapa} × ${altoMapa} casillas. Los números de spawn se asignan después.`,
    ),
    crear(
      'div',
      { clase: 'campos-linea' },
      crear(
        'label',
        { clase: 'campo-grupo' },
        crear('span', { clase: 'campo-etiqueta', texto: 'Filas' }),
        filas,
      ),
      crear(
        'label',
        { clase: 'campo-grupo' },
        crear('span', { clase: 'campo-etiqueta', texto: 'Columnas' }),
        columnas,
      ),
    ),
    error,
  );

  const { dialogo, botones, cerrar, resultado } = crearBase('Generar rejilla', formulario);
  formulario.id = 'form-rejilla';

  botones.append(
    crear('button', {
      clase: 'boton boton--fantasma',
      tipo: 'button',
      texto: 'Cancelar',
      on: { click: () => cerrar(null) },
    }),
    crear('button', {
      clase: 'boton boton--primario',
      tipo: 'submit',
      texto: 'Generar',
      atributos: { form: 'form-rejilla' },
    }),
  );

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const valorFilas = Number(filas.value);
    const valorColumnas = Number(columnas.value);

    if (
      !Number.isInteger(valorFilas) ||
      !Number.isInteger(valorColumnas) ||
      valorFilas < 1 ||
      valorColumnas < 1 ||
      valorFilas > altoMapa ||
      valorColumnas > anchoMapa
    ) {
      error.textContent = `Las filas deben estar entre 1 y ${altoMapa}, y las columnas entre 1 y ${anchoMapa}.`;
      error.hidden = false;
      return;
    }

    cerrar({ filas: valorFilas, columnas: valorColumnas });
  });

  setTimeout(() => filas.focus(), 30);
  dialogo.dataset.tipo = 'rejilla';
  return resultado;
}

/**
 * Muestra la biblioteca de plantillas guardadas.
 * @param {Array<{id:string,nombre:string,ancho:number,alto:number,actualizado:string}>} plantillas
 * @returns {Promise<{accion:'abrir'|'eliminar'|'importar', id?:string}|null>}
 */
export function dialogoAbrirPlantilla(plantillas) {
  const contenido = crear('div', { clase: 'lista-plantillas' });

  if (plantillas.length === 0) {
    contenido.append(
      crear(
        'div',
        { clase: 'estado-lista' },
        crear('p', { texto: 'Todavía no hay plantillas guardadas en este navegador.' }),
        crear('p', { clase: 'texto-sutil', texto: 'Puedes importar un archivo JSON o guardar el mapa actual.' }),
      ),
    );
  } else {
    for (const plantilla of plantillas) {
      contenido.append(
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
              texto: 'Abrir',
              on: { click: () => cerrar({ accion: 'abrir', id: plantilla.id }) },
            }),
            crear('button', {
              clase: 'boton boton--pequeno boton--peligro-suave',
              tipo: 'button',
              texto: 'Eliminar',
              on: { click: () => cerrar({ accion: 'eliminar', id: plantilla.id }) },
            }),
          ),
        ),
      );
    }
  }

  const { botones, cerrar, resultado, dialogo } = crearBase('Abrir plantilla', contenido);

  botones.append(
    crear('button', {
      clase: 'boton boton--fantasma',
      tipo: 'button',
      texto: 'Importar archivo',
      on: { click: () => cerrar({ accion: 'importar' }) },
    }),
    crear('button', {
      clase: 'boton boton--fantasma',
      tipo: 'button',
      texto: 'Cerrar',
      on: { click: () => cerrar(null) },
    }),
  );

  dialogo.dataset.tipo = 'abrir';
  return resultado;
}
