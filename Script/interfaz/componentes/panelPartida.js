/**
 * Panel lateral de la partida: estación, oleada, botón para finalizar la
 * oleada, nombres de los jugadores, lista de ranas, lista de cigüeñas (con su
 * tipo y las cartas que quedan en el mazo) y lista de vegetaciones colocadas
 * en el mapa.
 */

import {
  MAXIMO_CIGUENAS,
  OLEADAS_POR_ESTACION,
} from '../../dominio/reglas/partida.js';
import {
  DIRECCION_CIGUENA_POR_DEFECTO,
  obtenerDireccionCiguena,
  obtenerTipoCiguena,
  TIPO_CIGUENA_POR_DEFECTO,
  TIPOS_CIGUENA,
} from '../../dominio/constantes/tiposCiguena.js';
import { crear, vaciar } from '../utilidadesDom.js';

/**
 * Devuelve la definición del tipo de una cigüeña, con el tipo por defecto si
 * el identificador no existe en el catálogo.
 * @param {unknown} tipo
 * @returns {(typeof TIPOS_CIGUENA)[number]}
 */
function tipoDeCiguena(tipo) {
  return (
    obtenerTipoCiguena(tipo) ??
    obtenerTipoCiguena(TIPO_CIGUENA_POR_DEFECTO) ??
    TIPOS_CIGUENA[0]
  );
}

/**
 * Devuelve la etiqueta corta de la dirección de una cigüeña, con la
 * dirección por defecto si el identificador no existe.
 * @param {unknown} direccion
 * @returns {string}
 */
function etiquetaDireccionCiguena(direccion) {
  return (
    obtenerDireccionCiguena(direccion)?.etiqueta ??
    obtenerDireccionCiguena(DIRECCION_CIGUENA_POR_DEFECTO)?.etiqueta ??
    'N'
  );
}

/**
 * @param {Object} opciones
 * @param {HTMLElement} opciones.contenedor
 * @param {()=>void} opciones.alFinalizarOleada
 * @param {()=>void} opciones.alCambiarMapa
 */
export function crearPanelPartida({ contenedor, alFinalizarOleada, alCambiarMapa }) {
  const nombreMapa = crear('p', { clase: 'panel-subtitulo' });
  const subtituloMapa = crear('span', { clase: 'texto-sutil' });
  const contadorJugadores = crear('span', { clase: 'contador', texto: '0' });
  const listaJugadores = crear('ul', { clase: 'lista-jugadores' });
  const estacionValor = crear('strong', { clase: 'turno__valor' });
  const oleadaValor = crear('strong', { clase: 'turno__valor' });
  const resumen = crear('p', { clase: 'texto-sutil' });
  const turnoRana = crear('div', { clase: 'turno-rana' });
  const ayudaOleada = crear('p', { clase: 'formulario__ayuda' });
  const botonFinalizar = crear('button', {
    clase: 'boton boton--primario boton-partida',
    tipo: 'button',
    texto: 'Finalizar oleada',
    on: { click: alFinalizarOleada },
  });
  const contadorRanas = crear('span', { clase: 'contador', texto: '0' });
  const listaRanas = crear('ul', { clase: 'lista-ranas' });
  const contadorCiguenas = crear('span', { clase: 'contador', texto: '0' });
  const mazoRestante = crear('div', { clase: 'mazo-restante' });
  const lista = crear('ul', { clase: 'lista-ciguenas' });
  const contadorVegetaciones = crear('span', { clase: 'contador', texto: '0' });
  const listaVegetaciones = crear('ul', { clase: 'lista-vegetaciones' });

  contenedor.append(
    crear(
      'section',
      { clase: 'seccion-panel' },
      crear('h2', { clase: 'panel-titulo', texto: 'Partida' }),
      nombreMapa,
      subtituloMapa,
    ),
    crear(
      'section',
      { clase: 'seccion-panel' },
      crear(
        'div',
        { clase: 'panel-encabezado' },
        crear('h3', { clase: 'panel-subtitulo', texto: 'Jugadores' }),
        contadorJugadores,
      ),
      listaJugadores,
    ),
    crear(
      'section',
      { clase: 'seccion-panel' },
      crear(
        'div',
        { clase: 'turno' },
        crear(
          'div',
          { clase: 'turno__bloque' },
          crear('span', { clase: 'turno__etiqueta', texto: 'Estación' }),
          estacionValor,
        ),
        crear(
          'div',
          { clase: 'turno__bloque' },
          crear('span', { clase: 'turno__etiqueta', texto: 'Oleada' }),
          oleadaValor,
        ),
      ),
      resumen,
      turnoRana,
      botonFinalizar,
      ayudaOleada,
    ),
    crear(
      'section',
      { clase: 'seccion-panel' },
      crear(
        'div',
        { clase: 'panel-encabezado' },
        crear('h3', { clase: 'panel-subtitulo', texto: 'Ranas en el mapa' }),
        contadorRanas,
      ),
      listaRanas,
    ),
    crear(
      'section',
      { clase: 'seccion-panel' },
      crear(
        'div',
        { clase: 'panel-encabezado' },
        crear('h3', { clase: 'panel-subtitulo', texto: 'Cigüeñas en el mapa' }),
        contadorCiguenas,
      ),
      mazoRestante,
      lista,
    ),
    crear(
      'section',
      { clase: 'seccion-panel' },
      crear(
        'div',
        { clase: 'panel-encabezado' },
        crear('h3', { clase: 'panel-subtitulo', texto: 'Vegetación en el mapa' }),
        contadorVegetaciones,
      ),
      listaVegetaciones,
    ),
    crear(
      'section',
      { clase: 'seccion-panel' },
      crear('button', {
        clase: 'boton boton--fantasma',
        tipo: 'button',
        texto: 'Elegir otro mapa',
        on: { click: alCambiarMapa },
      }),
    ),
  );

  /**
   * @param {import('../../estado/almacenPartida.js').EstadoJuego} estado
   */
  function actualizar(estado) {
    const partida = estado.partida;

    if (!partida) {
      return;
    }

    nombreMapa.textContent = partida.mapa.nombre;
    subtituloMapa.textContent = `${partida.mapa.ancho} × ${partida.mapa.alto} casillas · ${partida.jugadores} jugadores`;
    estacionValor.textContent = String(partida.estacion);
    oleadaValor.textContent = `${partida.oleada} / ${OLEADAS_POR_ESTACION}`;
    const ranas = Array.isArray(partida.ranas) ? partida.ranas : [];
    const turnoJugador = Number.isInteger(partida.turnoJugador) ? partida.turnoJugador : null;
    resumen.textContent = `Cigüeñas en el mapa: ${partida.ciguenas.length} / ${MAXIMO_CIGUENAS} · Ranas: ${ranas.length} / ${partida.jugadores} · Vegetación: ${partida.vegetaciones.length}`;
    contadorCiguenas.textContent = String(partida.ciguenas.length);

    const nombresJugadores = Array.isArray(partida.nombresJugadores)
      ? partida.nombresJugadores
      : [];
    const nombreDeJugador = (jugador) =>
      nombresJugadores[jugador - 1] ?? `Jugador ${jugador}`;

    turnoRana.classList.toggle('turno-rana--activo', turnoJugador !== null);
    turnoRana.classList.toggle('turno-rana--completo', turnoJugador === null);

    if (turnoJugador !== null) {
      turnoRana.textContent = `Turno de las ranas: mueve el jugador ${turnoJugador} · ${nombreDeJugador(turnoJugador)}.`;
    } else if (ranas.length > 0) {
      turnoRana.textContent = 'Todas las ranas han movido en esta oleada.';
    } else {
      turnoRana.textContent = 'No hay ranas en el mapa: puedes finalizar la oleada.';
    }

    const rondaCompleta = turnoJugador === null;
    botonFinalizar.disabled = !rondaCompleta;
    ayudaOleada.textContent = rondaCompleta
      ? `Al pulsar Finalizar oleada se mueven las cigüeñas. Al terminar la oleada ${OLEADAS_POR_ESTACION} empieza la estación siguiente y aparecen cigüeñas.`
      : `Cada jugador mueve su rana una vez por oleada, en orden de jugador (1 → ${partida.jugadores}): pulsa su rana en el mapa y después la casilla de destino (o su propia casilla para pasar turno). Cuando todas las ranas hayan movido se habilitará Finalizar oleada.`;

    contadorJugadores.textContent = String(nombresJugadores.length);
    vaciar(listaJugadores);

    if (nombresJugadores.length === 0) {
      listaJugadores.append(
        crear('li', { clase: 'estado-lista', texto: 'No hay jugadores en esta partida.' }),
      );
    } else {
      nombresJugadores.forEach((nombre, indice) => {
        const numero = indice + 1;
        const tieneRana = ranas.some((rana) => rana.jugador === numero);
        let estadoJugador = 'Sin rana';
        let claseEstado = '';

        if (tieneRana) {
          if (turnoJugador === numero) {
            estadoJugador = 'Mueve ahora';
            claseEstado = 'fila-jugador--turno';
          } else if (turnoJugador === null || numero < turnoJugador) {
            estadoJugador = 'Ya ha movido';
            claseEstado = 'fila-jugador--movido';
          } else {
            estadoJugador = 'En espera';
          }
        }

        listaJugadores.append(
          crear(
            'li',
            { clase: ['fila-jugador', claseEstado] },
            crear('span', {
              clase: 'fila-jugador__numero',
              texto: String(numero),
            }),
            crear('strong', { clase: 'fila-jugador__nombre', texto: nombre }),
            crear('span', { clase: 'fila-jugador__estado', texto: estadoJugador }),
          ),
        );
      });
    }

    contadorRanas.textContent = String(ranas.length);
    vaciar(listaRanas);

    if (ranas.length === 0) {
      listaRanas.append(
        crear('li', { clase: 'estado-lista', texto: 'No hay ranas en el mapa.' }),
      );
    } else {
      ranas.forEach((rana) => {
        const nombre = nombreDeJugador(rana.jugador);
        const esTurno = rana.jugador === turnoJugador;
        const textoSector =
          Number.isInteger(rana.sector) ? `Sector ${rana.sector}` : 'Sin sector';
        listaRanas.append(
          crear(
            'li',
            { clase: ['fila-ciguena', 'fila-rana', esTurno ? 'fila-rana--turno' : ''] },
            crear('span', {
              clase: 'fila-ciguena__numero fila-rana__numero',
              texto: String(rana.jugador),
            }),
            crear(
              'span',
              { clase: 'fila-ciguena__datos' },
              crear('strong', { texto: nombre }),
              crear('span', {
                clase: 'texto-sutil',
                texto: esTurno ? `${textoSector} · Mueve ahora` : textoSector,
              }),
            ),
          ),
        );
      });
    }

    const mazo = Array.isArray(partida.mazoCiguena) ? partida.mazoCiguena : [];
    vaciar(mazoRestante);
    mazoRestante.append(crear('span', { clase: 'mazo-restante__etiqueta', texto: 'Mazo restante' }));

    if (mazo.length === 0) {
      mazoRestante.append(crear('span', { clase: 'texto-sutil', texto: 'agotado' }));
    } else {
      const restantes = new Map();
      for (const tipo of mazo) {
        restantes.set(tipo, (restantes.get(tipo) ?? 0) + 1);
      }

      for (const tipo of TIPOS_CIGUENA) {
        const cantidad = restantes.get(tipo.id) ?? 0;

        if (cantidad === 0) {
          continue;
        }

        const ficha = crear('span', { clase: 'mazo-restante__ficha' });
        const punto = crear('span', { clase: 'punto-tipo' });
        punto.style.background = tipo.color;
        ficha.append(punto, `${tipo.nombre} × ${cantidad}`);
        mazoRestante.append(ficha);
      }
    }

    vaciar(lista);

    if (partida.ciguenas.length === 0) {
      lista.append(
        crear('li', {
          clase: 'estado-lista',
          texto: 'Todavía no hay cigüeñas en el mapa.',
        }),
      );
    } else {
      partida.ciguenas.forEach((ciguena, indice) => {
        const tipo = tipoDeCiguena(ciguena.tipo);
        const direccion = etiquetaDireccionCiguena(ciguena.direccion);
        const numero = crear('span', { clase: 'fila-ciguena__numero', texto: String(indice + 1) });
        numero.style.background = tipo.color;
        numero.title = `Tipo: ${tipo.nombre}`;

        lista.append(
          crear(
            'li',
            { clase: 'fila-ciguena' },
            numero,
            crear(
              'span',
              { clase: 'fila-ciguena__datos' },
              crear('strong', { texto: `Cigüeña ${indice + 1}` }),
              crear('span', {
                clase: 'texto-sutil',
                texto: `${tipo.nombre} · Mirando ${direccion} · Sector ${ciguena.sector} · Casilla ${ciguena.numeroCasilla ?? '?'} · Estación ${ciguena.estacion}`,
              }),
            ),
          ),
        );
      });
    }

    contadorVegetaciones.textContent = String(partida.vegetaciones.length);

    vaciar(listaVegetaciones);

    if (partida.vegetaciones.length === 0) {
      listaVegetaciones.append(
        crear('li', {
          clase: 'estado-lista',
          texto: 'No hay vegetación en el mapa.',
        }),
      );
      return;
    }

    partida.vegetaciones.forEach((vegetacion, indice) => {
      listaVegetaciones.append(
        crear(
          'li',
          { clase: 'fila-ciguena fila-vegetacion' },
          crear('span', {
            clase: 'fila-ciguena__numero fila-vegetacion__numero',
            texto: String(indice + 1),
          }),
          crear(
            'span',
            { clase: 'fila-ciguena__datos' },
            crear('strong', { texto: `Vegetación ${indice + 1}` }),
            crear('span', {
              clase: 'texto-sutil',
              texto: `Sector ${vegetacion.sector}`,
            }),
          ),
        ),
      );
    });
  }

  return { actualizar };
}
