/**
 * Paso de preparación de la partida: resumen del mapa, avisos, número de
 * jugadores, nombres de cada jugador y tabla de apariciones por estación.
 */

import { evaluarMapa } from '../../dominio/servicios/validacionMapa.js';
import {
  ESTACIONES_CON_APARICION,
  JUGADORES_MAXIMO,
  JUGADORES_MINIMO,
  MAXIMO_CIGUENAS,
  OLEADAS_POR_ESTACION,
  VEGETACIONES_SECTOR_IMPAR,
  VEGETACIONES_SECTOR_PAR,
  sectoresConNenufar,
  sectoresConSpawn,
  sectoresConTierra,
  tablaApariciones,
} from '../../dominio/reglas/partida.js';
import { LONGITUD_MAXIMA_NOMBRE_JUGADOR } from '../../dominio/modelo/partida.js';
import {
  MAZO_CIGUENA,
  TAMANO_MAZO_CIGUENA,
  TIPOS_CIGUENA,
} from '../../dominio/constantes/tiposCiguena.js';
import { crear, opcion, vaciar } from '../utilidadesDom.js';

/**
 * Resumen visual de la composición del mazo de cigüeñas: un punto del color
 * de cada tipo, su nombre y el número de cartas.
 * @returns {HTMLElement}
 */
function crearResumenMazoCiguenas() {
  const cartasPorTipo = new Map(
    MAZO_CIGUENA.map((entrada) => [entrada.tipo, entrada.cantidad]),
  );
  const fichas = [];

  for (const tipo of TIPOS_CIGUENA) {
    const cantidad = cartasPorTipo.get(tipo.id) ?? 0;

    if (cantidad === 0) {
      continue;
    }

    const punto = crear('span', { clase: 'punto-tipo' });
    punto.style.background = tipo.color;

    fichas.push(
      crear(
        'li',
        { clase: 'mazo-ciguenas__ficha' },
        punto,
        crear('span', { texto: `${tipo.nombre} × ${cantidad}` }),
      ),
    );
  }

  return crear(
    'div',
    { clase: 'mazo-ciguenas' },
    crear('span', {
      clase: 'campo-etiqueta',
      texto: `Mazo de cigüeñas · ${TAMANO_MAZO_CIGUENA} cartas`,
    }),
    crear('ul', { clase: 'mazo-ciguenas__lista' }, ...fichas),
  );
}

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {()=>void} opciones.alVolver
 * @param {(jugadores:number)=>void} opciones.alCambiarJugadores
 * @param {(nombres:string[])=>void} opciones.alIniciar
 */
export function crearPreparacionPartida({
  contenedor,
  alVolver,
  alCambiarJugadores,
  alIniciar,
}) {
  const mapaResumen = crear('div', { clase: 'preparacion-mapa' });
  const avisos = crear('div', { clase: 'avisos-lista' });

  /** Nombres escritos por posición de jugador; se conservan al cambiar el número. */
  const nombresPorPosicion = Array.from({ length: JUGADORES_MAXIMO }, () => '');
  /** @type {HTMLInputElement[]} */
  let camposNombre = [];
  let jugadoresRenderizados = null;

  const contenedorNombres = crear('div', { clase: 'preparacion-jugadores' });
  const avisoNombres = crear('p', {
    clase: 'aviso-item aviso-item--aviso',
    texto: '',
  });
  avisoNombres.hidden = true;

  function ocultarAvisoNombres() {
    avisoNombres.hidden = true;
    avisoNombres.textContent = '';
  }

  function mostrarAvisoNombres(texto) {
    avisoNombres.textContent = texto;
    avisoNombres.hidden = false;
  }

  /**
   * Crea un campo de nombre por jugador para la cantidad indicada.
   * Solo reconstruye los campos si la cantidad cambia.
   * @param {number} cantidad
   */
  function renderizarNombres(cantidad) {
    if (jugadoresRenderizados === cantidad) {
      return;
    }

    jugadoresRenderizados = cantidad;
    camposNombre = [];
    vaciar(contenedorNombres);

    for (let indice = 0; indice < cantidad; indice += 1) {
      const campo = crear('input', {
        clase: 'campo',
        id: `juego-nombre-jugador-${indice + 1}`,
        name: `jugador-${indice + 1}`,
        tipo: 'text',
        valor: nombresPorPosicion[indice] ?? '',
        placeholder: `Jugador ${indice + 1}`,
        ariaLabel: `Nombre del jugador ${indice + 1}`,
        atributos: {
          maxlength: String(LONGITUD_MAXIMA_NOMBRE_JUGADOR),
          autocomplete: 'off',
        },
        on: {
          input: (evento) => {
            nombresPorPosicion[indice] = evento.target.value;
            ocultarAvisoNombres();
          },
        },
      });

      camposNombre.push(campo);
      contenedorNombres.append(
        crear(
          'label',
          { clase: 'campo-grupo' },
          crear('span', { clase: 'campo-etiqueta', texto: `Jugador ${indice + 1}` }),
          campo,
        ),
      );
    }
  }

  function intentarIniciar() {
    const cantidad = Number(selectorJugadores.value);
    const nombres = [];

    for (let indice = 0; indice < cantidad; indice += 1) {
      const texto = (camposNombre[indice]?.value ?? '').trim();

      if (!texto) {
        mostrarAvisoNombres(
          `Escribe el nombre del jugador ${indice + 1} antes de empezar la partida.`,
        );
        camposNombre[indice]?.focus();
        return;
      }

      nombres.push(texto);
    }

    ocultarAvisoNombres();
    alIniciar(nombres);
  }

  const selectorJugadores = crear('select', {
    clase: 'campo',
    id: 'juego-jugadores',
    ariaLabel: 'Número de jugadores',
  });

  for (let numero = JUGADORES_MINIMO; numero <= JUGADORES_MAXIMO; numero += 1) {
    selectorJugadores.append(
      opcion(String(numero), `${numero} ${numero === 1 ? 'jugador' : 'jugadores'}`),
    );
  }

  selectorJugadores.addEventListener('change', () => {
    ocultarAvisoNombres();
    alCambiarJugadores(Number(selectorJugadores.value));
  });

  /** @type {HTMLTableCellElement[]} */
  const celdasEstacion = [];

  const filaApariciones = crear('tr', {}, crear('th', { texto: 'Cigüeñas' }));

  for (let estacion = 1; estacion <= ESTACIONES_CON_APARICION; estacion += 1) {
    const celda = crear('td', { texto: '0' });
    celdasEstacion.push(celda);
    filaApariciones.append(celda);
  }

  const celdaTotal = crear('td', { texto: '0' });
  filaApariciones.append(celdaTotal);

  const tabla = crear(
    'table',
    { clase: 'tabla-apariciones' },
    crear(
      'thead',
      {},
      crear(
        'tr',
        {},
        crear('th', { texto: 'Estación' }),
        ...Array.from({ length: ESTACIONES_CON_APARICION }, (_, indice) =>
          crear('th', { texto: String(indice + 1) }),
        ),
        crear('th', { texto: 'Total' }),
      ),
    ),
    crear('tbody', {}, filaApariciones),
  );

  contenedor.append(
    crear(
      'div',
      { clase: 'tarjeta-juego' },
      crear('h2', { clase: 'tarjeta-juego__titulo', texto: 'Mapa seleccionado' }),
      mapaResumen,
      avisos,
    ),
    crear(
      'div',
      { clase: 'tarjeta-juego' },
      crear('h2', { clase: 'tarjeta-juego__titulo', texto: 'Jugadores y apariciones' }),
      crear(
        'label',
        { clase: 'campo-grupo preparacion-selector' },
        crear('span', { clase: 'campo-etiqueta', texto: 'Número de jugadores' }),
        selectorJugadores,
      ),
      crear(
        'div',
        { clase: 'campo-grupo preparacion-jugadores-grupo' },
        crear('span', { clase: 'campo-etiqueta', texto: 'Nombres de jugadores' }),
        contenedorNombres,
        avisoNombres,
      ),
      tabla,
      crearResumenMazoCiguenas(),
      crear('p', {
        clase: 'formulario__ayuda',
        texto: `Cada estación tiene ${OLEADAS_POR_ESTACION} oleadas. Las cigüeñas aparecen al inicio de cada estación; a partir de la estación ${ESTACIONES_CON_APARICION + 1} no aparecen más cigüeñas, pero el juego continúa.`,
      }),
      crear('p', {
        clase: 'formulario__ayuda',
        texto: `Al empezar la partida se baraja un mazo de ${TAMANO_MAZO_CIGUENA} cartas de cigüeña. Cada cigüeña que aparece roba la carta superior y no se repone: cuantas más cartas haya de un tipo, más probable es que aparezca, y una partida completa agota el mazo.`,
      }),
      crear('p', {
        clase: 'formulario__ayuda',
        texto: 'Al empezar la partida aparece una rana por jugador: cada rana elige un cuadrante al azar con algún nenúfar libre y ocupa uno de sus nenúfares, sin repetir nenúfar. Cada oleada, los jugadores mueven su rana en orden de jugador (1 → N) a cualquier casilla libre de otras ranas y cigüeñas; moverla a su propia casilla pasa turno. Cuando todas han movido se habilita Finalizar oleada.',
      }),
      crear('p', {
        clase: 'formulario__ayuda',
        texto: `La vegetación aparece solo al empezar la partida: ${VEGETACIONES_SECTOR_IMPAR} fichas en cada sector impar y ${VEGETACIONES_SECTOR_PAR} en cada sector par, sobre casillas de tierra sin marcador de spawn.`,
      }),
      crear(
        'div',
        { clase: 'selector-acciones preparacion-acciones' },
        crear('button', {
          clase: 'boton boton--fantasma',
          tipo: 'button',
          texto: 'Volver a elegir mapa',
          on: {
            click: () => {
              ocultarAvisoNombres();
              alVolver();
            },
          },
        }),
        crear('button', {
          clase: 'boton boton--primario',
          tipo: 'button',
          texto: 'Empezar partida',
          on: { click: intentarIniciar },
        }),
      ),
    ),
  );

  /**
   * @param {import('../../estado/almacenPartida.js').EstadoJuego} estado
   */
  function actualizar(estado) {
    const mapa = estado.mapa;

    if (!mapa) {
      return;
    }

    const evaluacion = evaluarMapa(mapa);
    const sectores = sectoresConSpawn(mapa);
    const casillasSpawn = sectores.reduce(
      (total, sector) => total + sector.casillas.length,
      0,
    );
    const sectoresTierra = sectoresConTierra(mapa);
    const vegetacionInicial = sectoresTierra.reduce(
      (total, sector) => total + sector.objetivo,
      0,
    );
    const nenufares = sectoresConNenufar(mapa).reduce(
      (total, sector) => total + sector.casillas.length,
      0,
    );

    vaciar(mapaResumen);
    mapaResumen.append(
      crear(
        'div',
        { clase: 'preparacion-mapa__nombre' },
        crear('strong', { texto: mapa.nombre }),
        crear('span', {
          clase: 'texto-sutil',
          texto: `${mapa.ancho} × ${mapa.alto} casillas`,
        }),
      ),
      crear(
        'div',
        { clase: 'preparacion-datos' },
        crear(
          'div',
          { clase: 'dato-juego' },
          crear('span', { clase: 'dato-juego__etiqueta', texto: 'Sectores con spawn' }),
          crear('strong', {
            clase: 'dato-juego__valor',
            texto: `${sectores.length} / ${mapa.cuadrantes.length}`,
          }),
        ),
        crear(
          'div',
          { clase: 'dato-juego' },
          crear('span', { clase: 'dato-juego__etiqueta', texto: 'Casillas de spawn' }),
          crear('strong', { clase: 'dato-juego__valor', texto: String(casillasSpawn) }),
        ),
        crear(
          'div',
          { clase: 'dato-juego' },
          crear('span', { clase: 'dato-juego__etiqueta', texto: 'Máximo de cigüeñas' }),
          crear('strong', { clase: 'dato-juego__valor', texto: String(MAXIMO_CIGUENAS) }),
        ),
        crear(
          'div',
          { clase: 'dato-juego' },
          crear('span', { clase: 'dato-juego__etiqueta', texto: 'Vegetación al inicio' }),
          crear('strong', { clase: 'dato-juego__valor', texto: String(vegetacionInicial) }),
        ),
        crear(
          'div',
          { clase: 'dato-juego' },
          crear('span', { clase: 'dato-juego__etiqueta', texto: 'Nenúfares' }),
          crear('strong', { clase: 'dato-juego__valor', texto: String(nenufares) }),
        ),
      ),
    );

    vaciar(avisos);

    /** @type {Array<{texto:string, tipo:'error'|'aviso'}>} */
    const mensajes = [
      ...evaluacion.errores.map((texto) => ({ texto, tipo: 'error' })),
      ...evaluacion.advertencias.map((texto) => ({ texto, tipo: 'aviso' })),
    ];

    if (casillasSpawn === 0) {
      mensajes.push({
        texto: 'En esta partida no aparecerá ninguna cigüeña: el mapa no tiene casillas de spawn dentro de un cuadrante.',
        tipo: 'aviso',
      });
    } else if (casillasSpawn < MAXIMO_CIGUENAS) {
      mensajes.push({
        texto: `El mapa permite colocar como máximo ${casillasSpawn} ${casillasSpawn === 1 ? 'cigüeña' : 'cigüeñas'}; la tabla completa llega a ${MAXIMO_CIGUENAS}.`,
        tipo: 'aviso',
      });
    }

    if (mapa.cuadrantes.length === 0) {
      mensajes.push({
        texto: 'No aparecerá ninguna rana: el mapa no tiene cuadrantes.',
        tipo: 'aviso',
      });
    } else if (nenufares === 0) {
      mensajes.push({
        texto: 'No aparecerá ninguna rana: el mapa no tiene nenúfares dentro de un cuadrante.',
        tipo: 'aviso',
      });
    } else if (nenufares < JUGADORES_MAXIMO) {
      mensajes.push({
        texto: `El mapa permite colocar como máximo ${nenufares} ${nenufares === 1 ? 'rana' : 'ranas'}; con más de ${nenufares} ${nenufares === 1 ? 'jugador' : 'jugadores'} algunas no aparecerán.`,
        tipo: 'aviso',
      });
    }

    if (mapa.cuadrantes.length === 0) {
      mensajes.push({
        texto: 'No aparecerá ninguna vegetación: el mapa no tiene cuadrantes.',
        tipo: 'aviso',
      });
    } else {
      for (const sector of sectoresTierra) {
        if (sector.casillas === 0) {
          mensajes.push({
            texto: `El sector ${sector.sector} no tiene casillas de tierra libres: no aparecerá vegetación en él.`,
            tipo: 'aviso',
          });
        } else if (sector.casillas < sector.objetivo) {
          mensajes.push({
            texto: `El sector ${sector.sector} permite ${sector.casillas} ${sector.casillas === 1 ? 'vegetación' : 'vegetaciones'} de las ${sector.objetivo} previstas.`,
            tipo: 'aviso',
          });
        }
      }
    }

    if (mensajes.length === 0) {
      avisos.append(
        crear('p', {
          clase: 'texto-exito',
          texto: 'El mapa tiene casillas de spawn y de tierra suficientes para la partida.',
        }),
      );
    } else {
      for (const mensaje of mensajes) {
        avisos.append(
          crear('p', {
            clase: `aviso-item aviso-item--${mensaje.tipo}`,
            texto: mensaje.texto,
          }),
        );
      }
    }

    selectorJugadores.value = String(estado.jugadores);
    renderizarNombres(estado.jugadores);
    const apariciones = tablaApariciones(estado.jugadores);

    celdasEstacion.forEach((celda, indice) => {
      celda.textContent = String(apariciones[indice] ?? 0);
    });

    celdaTotal.textContent = String(apariciones.reduce((total, cantidad) => total + cantidad, 0));
  }

  return { actualizar };
}
