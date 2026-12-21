/**
 * Diálogo de ajustes de vista del modo juego.
 *
 * Permite ajustar la visibilidad y la intensidad del fondo de calco, el color
 * de cada terreno y qué elementos del mapa se ven. Los cambios se aplican en
 * vivo mediante `alCambiar` y se persisten al cerrar mediante `alCerrar`.
 * Nunca modifica la plantilla.
 */

import { ELEMENTOS_MAPA } from '../../dominio/constantes/elementosMapa.js';
import { TERRENOS } from '../../dominio/constantes/terrenos.js';
import {
  crearPreferenciasVistaIniciales,
  normalizarColorHex,
  normalizarPreferenciasVista,
} from '../../dominio/reglas/preferenciasVista.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {(preferencias:import('../../dominio/reglas/preferenciasVista.js').PreferenciasVista)=>void} opciones.alCambiar
 * @param {(preferencias:import('../../dominio/reglas/preferenciasVista.js').PreferenciasVista)=>void} opciones.alCerrar
 */
export function crearPanelAjustesVista({ alCambiar, alCerrar }) {
  let dialogoAbierto = false;

  /**
   * Abre el diálogo de ajustes para el mapa y las preferencias indicadas.
   * @param {{mapa:import('../../dominio/modelo/mapa.js').DocumentoMapa, preferencias:import('../../dominio/reglas/preferenciasVista.js').PreferenciasVista}} opciones
   */
  function abrir({ mapa, preferencias }) {
    if (dialogoAbierto) {
      return;
    }

    dialogoAbierto = true;

    let actuales = normalizarPreferenciasVista(preferencias);
    const fondo = mapa?.fondo ?? {};
    const tieneFondo = Boolean(fondo.imagen);
    const fondoVisibleDefecto = Boolean(fondo.visible);
    const fondoIntensidadDefecto = Number.isFinite(fondo.opacidad)
      ? Math.min(1, Math.max(0, fondo.opacidad))
      : 0.5;

    const casillaFondo = crear('input', {
      id: 'ajustes-fondo-visible',
      tipo: 'checkbox',
      disabled: !tieneFondo,
      on: {
        change: (evento) => aplicar({ ...actuales, fondoVisible: evento.target.checked }),
      },
    });

    const salidaIntensidad = crear('span', { clase: 'salida-rango' });
    const rangoIntensidad = crear('input', {
      id: 'ajustes-fondo-intensidad',
      clase: 'rango',
      tipo: 'range',
      min: 0,
      max: 100,
      step: 1,
      disabled: !tieneFondo,
      ariaLabel: 'Intensidad del fondo',
      on: {
        input: (evento) => {
          aplicar({ ...actuales, fondoIntensidad: Number(evento.target.value) / 100 });
        },
      },
    });

    const botonRestablecerFondo = crear('button', {
      clase: 'boton boton--pequeno boton--fantasma',
      tipo: 'button',
      texto: 'Restablecer fondo',
      on: {
        click: () => aplicar({ ...actuales, fondoVisible: null, fondoIntensidad: null }),
      },
    });

    const listaColores = crear('div', { clase: 'ajustes-vista__colores' });

    const filasColor = TERRENOS.map((terreno) => {
      const colorDefecto = terreno.color;
      const entrada = crear('input', {
        id: `ajustes-color-${terreno.id}`,
        clase: 'campo campo--color ajustes-vista__color',
        tipo: 'color',
        valor: colorDefecto,
        ariaLabel: `Color de ${terreno.nombre}`,
        on: {
          input: (evento) => {
            const color = normalizarColorHex(evento.target.value);

            if (!color) {
              return;
            }

            aplicar({
              ...actuales,
              coloresTerreno: { ...actuales.coloresTerreno, [terreno.id]: color },
            });
          },
        },
      });

      const boton = crear('button', {
        clase: 'boton boton--pequeno boton--fantasma',
        tipo: 'button',
        texto: 'Restablecer',
        titulo: `Volver al color original de ${terreno.nombre}`,
        ariaLabel: `Restablecer color de ${terreno.nombre}`,
        on: {
          click: () => {
            const coloresTerreno = { ...actuales.coloresTerreno };
            delete coloresTerreno[terreno.id];
            aplicar({ ...actuales, coloresTerreno });
          },
        },
      });

      listaColores.append(
        crear(
          'div',
          { clase: 'ajustes-vista__fila-color' },
          crear('label', {
            clase: 'ajustes-vista__nombre',
            texto: terreno.nombre,
            atributos: { for: `ajustes-color-${terreno.id}` },
          }),
          entrada,
          boton,
        ),
      );

      return { id: terreno.id, colorDefecto, entrada, boton };
    });

    const bloqueFondo = crear(
      'section',
      { clase: 'ajustes-vista__bloque' },
      crear('h3', { clase: 'ajustes-vista__titulo', texto: 'Fondo de calco' }),
      tieneFondo
        ? null
        : crear('p', {
            clase: 'ajustes-vista__nota',
            texto:
              'Este mapa no tiene imagen de fondo. Carga una plantilla con fondo para ajustar su visibilidad e intensidad.',
          }),
      crear(
        'label',
        { clase: 'casilla-capas casilla-capas--panel' },
        casillaFondo,
        crear('span', { texto: 'Mostrar fondo' }),
      ),
      crear(
        'label',
        { clase: 'campo-grupo' },
        crear('span', { clase: 'campo-etiqueta-linea' }, 'Intensidad', salidaIntensidad),
        rangoIntensidad,
      ),
      crear('div', { clase: 'ajustes-vista__acciones-linea' }, botonRestablecerFondo),
    );

    const bloqueColores = crear(
      'section',
      { clase: 'ajustes-vista__bloque' },
      crear('h3', { clase: 'ajustes-vista__titulo', texto: 'Colores de terrenos' }),
      listaColores,
    );

    const listaElementos = crear('div', { clase: 'ajustes-vista__elementos' });

    const filasElemento = ELEMENTOS_MAPA.map((elemento) => {
      const casilla = crear('input', {
        id: `ajustes-elemento-${elemento.id}`,
        tipo: 'checkbox',
        on: {
          change: (evento) => {
            const elementosVisibles = { ...actuales.elementosVisibles };

            if (evento.target.checked) {
              delete elementosVisibles[elemento.id];
            } else {
              elementosVisibles[elemento.id] = false;
            }

            aplicar({ ...actuales, elementosVisibles });
          },
        },
      });

      listaElementos.append(
        crear(
          'label',
          { clase: 'casilla-capas casilla-capas--panel' },
          casilla,
          crear('span', { texto: elemento.nombre }),
        ),
      );

      return { id: elemento.id, casilla };
    });

    const botonRestablecerElementos = crear('button', {
      clase: 'boton boton--pequeno boton--fantasma',
      tipo: 'button',
      texto: 'Restablecer elementos',
      on: {
        click: () => aplicar({ ...actuales, elementosVisibles: {} }),
      },
    });

    const bloqueElementos = crear(
      'section',
      { clase: 'ajustes-vista__bloque' },
      crear('h3', { clase: 'ajustes-vista__titulo', texto: 'Elementos del mapa' }),
      crear('p', {
        clase: 'ajustes-vista__nota',
        texto:
          'Oculta o muestra partes del mapa. Es solo visual: la partida y sus reglas no cambian.',
      }),
      listaElementos,
      crear('div', { clase: 'ajustes-vista__acciones-linea' }, botonRestablecerElementos),
    );

    const botonRestablecerTodo = crear('button', {
      clase: 'boton boton--fantasma ajustes-vista__restablecer-todo',
      tipo: 'button',
      texto: 'Restablecer todo',
      on: { click: () => aplicar(crearPreferenciasVistaIniciales()) },
    });

    const dialogo = crear(
      'dialog',
      { clase: 'dialogo', dataset: { tipo: 'ajustes-vista' } },
      crear(
        'div',
        { clase: 'dialogo__cabecera' },
        crear('h2', { clase: 'dialogo__titulo', texto: 'Ajustes de vista' }),
        crear('button', {
          clase: 'dialogo__cerrar',
          tipo: 'button',
          texto: '×',
          ariaLabel: 'Cerrar',
          on: { click: () => cerrar() },
        }),
      ),
      crear(
        'div',
        { clase: 'dialogo__cuerpo' },
        crear(
          'div',
          { clase: 'ajustes-vista' },
          bloqueFondo,
          bloqueColores,
          bloqueElementos,
          crear('p', {
            clase: 'ajustes-vista__nota',
            texto:
              'Estos ajustes solo cambian cómo ves el mapa en esta partida; la plantilla no se modifica.',
          }),
        ),
      ),
      crear(
        'div',
        { clase: 'dialogo__acciones' },
        botonRestablecerTodo,
        crear('button', {
          clase: 'boton boton--primario',
          tipo: 'button',
          texto: 'Aplicar',
          on: { click: () => cerrar() },
        }),
      ),
    );

    function sincronizar() {
      const visible = actuales.fondoVisible ?? fondoVisibleDefecto;
      const intensidad = actuales.fondoIntensidad ?? fondoIntensidadDefecto;

      casillaFondo.checked = tieneFondo ? visible : false;
      casillaFondo.disabled = !tieneFondo;
      rangoIntensidad.disabled = !tieneFondo;
      rangoIntensidad.value = String(Math.round(intensidad * 100));
      salidaIntensidad.textContent = `${Math.round(intensidad * 100)} %`;
      botonRestablecerFondo.disabled =
        !tieneFondo ||
        (actuales.fondoVisible === null && actuales.fondoIntensidad === null);

      for (const fila of filasColor) {
        const personalizado = actuales.coloresTerreno[fila.id];
        fila.entrada.value = personalizado ?? fila.colorDefecto;
        fila.boton.disabled = !personalizado;
      }

      for (const fila of filasElemento) {
        fila.casilla.checked = actuales.elementosVisibles[fila.id] !== false;
      }

      const hayElementosOcultos = Object.keys(actuales.elementosVisibles).length > 0;
      botonRestablecerElementos.disabled = !hayElementosOcultos;

      const sinPersonalizar =
        actuales.fondoVisible === null &&
        actuales.fondoIntensidad === null &&
        Object.keys(actuales.coloresTerreno).length === 0 &&
        !hayElementosOcultos;
      botonRestablecerTodo.disabled = sinPersonalizar;
    }

    function aplicar(siguientes) {
      actuales = normalizarPreferenciasVista(siguientes);
      sincronizar();
      alCambiar(actuales);
    }

    function cerrar() {
      if (!dialogoAbierto) {
        return;
      }

      dialogoAbierto = false;

      try {
        alCerrar(actuales);
      } finally {
        if (dialogo.open) {
          dialogo.close();
        }

        dialogo.remove();
      }
    }

    dialogo.addEventListener('cancel', (evento) => {
      evento.preventDefault();
      cerrar();
    });

    dialogo.addEventListener('click', (evento) => {
      if (evento.target === dialogo) {
        cerrar();
      }
    });

    sincronizar();
    document.body.append(dialogo);
    dialogo.showModal();

    if (tieneFondo) {
      casillaFondo.focus();
    } else {
      filasColor[0]?.entrada.focus();
    }
  }

  return { abrir };
}
