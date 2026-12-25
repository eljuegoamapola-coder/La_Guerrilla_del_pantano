/**
 * Composición del modo juego: elegir mapa, preparar la partida y jugar.
 * La partida no se guarda en el navegador y el mapa elegido nunca se modifica.
 */

import { crearAlmacenPartida, crearEstadoPartidaInicial } from '../estado/almacenPartida.js';
import {
  ESTACIONES_CON_APARICION,
  VEGETACIONES_SECTOR_IMPAR,
  VEGETACIONES_SECTOR_PAR,
  crearPartida,
  esNumeroJugadoresValido,
  finalizarOleada,
} from '../dominio/reglas/partida.js';
import { moverRana, ranaDelTurno } from '../dominio/reglas/movimientoRana.js';
import {
  crearPreferenciasVistaIniciales,
  normalizarPreferenciasVista,
} from '../dominio/reglas/preferenciasVista.js';
import { crearRenderizador } from '../interfaz/lienzo/renderizador.js';
import { crearNavegacion } from '../interfaz/lienzo/navegacion.js';
import { crearNotificaciones } from '../interfaz/componentes/notificaciones.js';
import { crearSelectorMapas } from '../interfaz/componentes/selectorMapas.js';
import { crearPreparacionPartida } from '../interfaz/componentes/preparacionPartida.js';
import { crearPanelPartida } from '../interfaz/componentes/panelPartida.js';
import { crearPanelAjustesVista } from '../interfaz/componentes/panelAjustesVista.js';
import { dialogoConfirmar } from '../interfaz/componentes/dialogos.js';
import {
  cargarPlantilla,
  cargarPreferenciasVista,
  guardarPreferenciasVista,
  listarPlantillas,
} from '../infraestructura/almacenamientoLocal.js';
import {
  cargarDocumentoDesdeUrl,
  importarDocumentoDesdeArchivo,
} from '../infraestructura/archivosJson.js';
import { formatearPorcentaje } from '../utilidades/formato.js';
import { crearSincronizacionFondo } from './sincronizacionFondo.js';
import { crearSincronizacionImagenesCiguena } from './sincronizacionImagenesCiguena.js';
import { crearSincronizacionImagenesVegetacion } from './sincronizacionImagenesVegetacion.js';

const RUTA_EJEMPLO = './Recurso/plantillas/ejemplo-16x16.json';

/**
 * Inicia la aplicación del modo juego.
 */
export function iniciarJuego() {
  const porId = (id) => {
    const elemento = document.getElementById(id);

    if (!elemento) {
      throw new Error(`Falta el elemento #${id} en juego.html`);
    }

    return elemento;
  };

  const notificaciones = crearNotificaciones(porId('capa-notificaciones'));
  const nivelZoom = porId('juego-nivel-zoom');

  let preferenciasVista = crearPreferenciasVistaIniciales();

  try {
    preferenciasVista = cargarPreferenciasVista();
  } catch (error) {
    notificaciones.error(error.message);
  }

  const almacen = crearAlmacenPartida({
    ...crearEstadoPartidaInicial(),
    preferenciasVista,
  });

  /** Id de la rana seleccionada para moverla (estado efímero de interfaz). */
  let ranaSeleccionadaId = null;

  /**
   * Nombre visible de un jugador de la partida.
   * @param {import('../dominio/modelo/partida.js').Partida} partida
   * @param {number} jugador
   * @returns {string}
   */
  function nombreJugador(partida, jugador) {
    return partida.nombresJugadores?.[jugador - 1] ?? `Jugador ${jugador}`;
  }

  function estadoParaRenderizar(estado) {
    const preferencias = estado.preferenciasVista ?? crearPreferenciasVistaIniciales();
    const elementosVisibles = preferencias.elementosVisibles ?? {};
    const elementoVisible = (id) => elementosVisibles[id] !== false;
    const partida = estado.fase === 'partida' ? estado.partida : null;
    const ranaTurno = partida ? ranaDelTurno(partida) : null;
    const ranaSeleccionada =
      partida && ranaSeleccionadaId
        ? partida.ranas.find((rana) => rana.id === ranaSeleccionadaId) ?? null
        : null;

    return {
      mapa: estado.mapa,
      mostrarCuadricula: elementoVisible('cuadricula'),
      mostrarSectores: elementoVisible('sectores'),
      mostrarCamposCiguenas: elementoVisible('campos_ciguenas'),
      mostrarCiguenas: elementoVisible('ciguenas'),
      mostrarRanas: elementoVisible('ranas'),
      mostrarVegetaciones: elementoVisible('vegetacion'),
      mostrarCobertura: false,
      cuadranteSeleccionado: null,
      casillaSeleccionada: null,
      ciguenas: partida ? partida.ciguenas : null,
      ranas: partida ? partida.ranas : null,
      ranaTurno,
      ranaSeleccionada,
      ranaSeleccionadaId: ranaSeleccionada?.id ?? null,
      vegetaciones: partida ? partida.vegetaciones : null,
      coloresTerreno: preferencias.coloresTerreno,
      fondoVista: {
        visible: preferencias.fondoVisible,
        opacidad: preferencias.fondoIntensidad,
      },
    };
  }

  const renderizador = crearRenderizador({
    canvasMapa: porId('lienzo-juego-mapa'),
    canvasInteraccion: porId('lienzo-juego-interaccion'),
    contenedor: porId('area-lienzo-juego'),
    obtenerEstado: () => estadoParaRenderizar(almacen.obtenerEstado()),
    alCambiarVista: (camara) => {
      nivelZoom.textContent = formatearPorcentaje(camara.escala * 100);
    },
  });

  renderizador.iniciar();

  const sincronizacionImagenesCiguena = crearSincronizacionImagenesCiguena({
    renderizador,
    notificaciones,
  });
  sincronizacionImagenesCiguena.sincronizar();

  const sincronizacionImagenesVegetacion = crearSincronizacionImagenesVegetacion({
    renderizador,
    notificaciones,
  });
  sincronizacionImagenesVegetacion.sincronizar();

  const sincronizacionFondo = crearSincronizacionFondo({ renderizador, notificaciones });
  const navegacion = crearNavegacion({
    canvas: porId('lienzo-juego-interaccion'),
    renderizador,
    alPulsarCasilla: manejarClicCasilla,
  });

  const selectorMapas = crearSelectorMapas({
    contenedor: porId('contenedor-selector-mapas'),
    alElegirGuardada: (id) => elegirPlantillaGuardada(id),
    alImportar: () => porId('entrada-importar-juego').click(),
    alCargarEjemplo: () => cargarEjemplo(),
  });

  const preparacion = crearPreparacionPartida({
    contenedor: porId('contenedor-preparacion'),
    alVolver: () => volverAElegirMapa({ confirmar: false }),
    alCambiarJugadores: (jugadores) => {
      if (esNumeroJugadoresValido(jugadores)) {
        almacen.actualizar({ jugadores });
      }
    },
    alIniciar: (nombres) => iniciarPartida(nombres),
  });

  const panelPartida = crearPanelPartida({
    contenedor: porId('contenedor-panel-partida'),
    alFinalizarOleada: () => avanzarOleada(),
    alCambiarMapa: () => volverAElegirMapa({ confirmar: true }),
  });

  const panelAjustesVista = crearPanelAjustesVista({
    alCambiar: (preferencias) => {
      almacen.actualizar({
        preferenciasVista: normalizarPreferenciasVista(preferencias),
      });
    },
    alCerrar: (preferencias) => {
      try {
        const guardadas = guardarPreferenciasVista(preferencias);
        almacen.actualizar({ preferenciasVista: guardadas });
      } catch (error) {
        notificaciones.error(error.message);
      }
    },
  });

  function refrescarSelector() {
    let plantillas = [];
    let avisoAlmacen = null;

    try {
      plantillas = listarPlantillas();
    } catch (error) {
      avisoAlmacen = error.message;
    }

    selectorMapas.mostrar(plantillas, avisoAlmacen);
  }

  function adoptarMapa(mapa, mensaje) {
    almacen.actualizar({ fase: 'preparacion', mapa, partida: null });
    notificaciones.exito(mensaje);
  }

  function elegirPlantillaGuardada(id) {
    try {
      const mapa = cargarPlantilla(id);

      if (!mapa) {
        notificaciones.error('La plantilla ya no está disponible en este navegador.');
        refrescarSelector();
        return;
      }

      adoptarMapa(mapa, `Plantilla «${mapa.nombre}» cargada.`);
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  async function cargarEjemplo() {
    try {
      const mapa = await cargarDocumentoDesdeUrl(RUTA_EJEMPLO);
      adoptarMapa(mapa, 'Plantilla de ejemplo cargada.');
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  function iniciarPartida(nombres) {
    const estado = almacen.obtenerEstado();

    if (!estado.mapa) {
      return;
    }

    try {
      const { partida, aviso, avisosVegetacion, avisosRanas } = crearPartida(
        estado.mapa,
        estado.jugadores,
        nombres,
      );
      ranaSeleccionadaId = null;
      almacen.actualizar({ fase: 'partida', partida });

      if (aviso) {
        notificaciones.aviso(aviso);
      } else {
        const total = partida.ciguenas.length;
        notificaciones.info(
          `Empieza la estación 1: aparecen ${total} ${total === 1 ? 'cigüeña' : 'cigüeñas'}.`,
        );
      }

      if (avisosRanas.length > 0) {
        for (const avisoRanas of avisosRanas) {
          notificaciones.aviso(avisoRanas);
        }
      } else {
        const totalRanas = partida.ranas.length;
        notificaciones.info(
          `Aparecen ${totalRanas} ${totalRanas === 1 ? 'rana' : 'ranas'}: una por jugador, sobre nenúfares.`,
        );
      }

      if (avisosVegetacion.length > 0) {
        for (const avisoVegetacion of avisosVegetacion) {
          notificaciones.aviso(avisoVegetacion);
        }
      } else if (partida.vegetaciones.length === 0) {
        notificaciones.aviso('No aparece ninguna vegetación: el mapa no tiene cuadrantes.');
      } else {
        const totalVegetacion = partida.vegetaciones.length;
        notificaciones.info(
          `Aparecen ${totalVegetacion} ${totalVegetacion === 1 ? 'vegetación' : 'vegetaciones'}: ${VEGETACIONES_SECTOR_IMPAR} por sector impar y ${VEGETACIONES_SECTOR_PAR} por sector par.`,
        );
      }
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  /**
   * Gestiona un clic (sin arrastre) sobre una casilla del mapa durante la
   * partida: primero selecciona la rana del turno y después mueve la rana
   * seleccionada a la casilla pulsada (o pasa turno si es su propia casilla).
   * Devuelve true si el clic se ha consumido.
   * @param {{x:number, y:number}} casilla
   * @returns {boolean}
   */
  function manejarClicCasilla({ x, y }) {
    const estado = almacen.obtenerEstado();

    if (estado.fase !== 'partida' || !estado.partida) {
      return false;
    }

    const partida = estado.partida;
    const ranaTurno = ranaDelTurno(partida);

    if (!ranaTurno) {
      return false;
    }

    if (x < 0 || y < 0 || x >= partida.mapa.ancho || y >= partida.mapa.alto) {
      return false;
    }

    const seleccionada = ranaSeleccionadaId === ranaTurno.id;
    const nombreTurno = nombreJugador(partida, ranaTurno.jugador);

    if (!seleccionada) {
      if (ranaTurno.x === x && ranaTurno.y === y) {
        ranaSeleccionadaId = ranaTurno.id;
        renderizador.solicitarInteraccion();
        notificaciones.info(
          `Rana de ${nombreTurno} seleccionada. Pulsa una casilla libre para moverla o su propia casilla para pasar turno.`,
        );
        return true;
      }

      const otraRana = partida.ranas.find(
        (rana) => rana.jugador !== ranaTurno.jugador && rana.x === x && rana.y === y,
      );

      if (otraRana) {
        notificaciones.aviso(
          `No es el turno de ${nombreJugador(partida, otraRana.jugador)}: mueve la rana de ${nombreTurno}.`,
        );
        return true;
      }

      return false;
    }

    const resultado = moverRana(partida, ranaTurno.jugador, x, y);

    if (!resultado.ok) {
      notificaciones.aviso(resultado.error);
      return true;
    }

    ranaSeleccionadaId = null;
    almacen.actualizar({ partida: resultado.partida });

    if (resultado.paso) {
      notificaciones.info(`${nombreTurno} pasa turno sin mover la rana.`);
    }

    if (resultado.partida.turnoJugador === null) {
      notificaciones.info('Todas las ranas han movido: ya puedes pulsar Finalizar oleada.');
    }

    return true;
  }

  function avanzarOleada() {
    const estado = almacen.obtenerEstado();

    if (!estado.partida) {
      return;
    }

    const anterior = estado.partida;
    const resultado = finalizarOleada(anterior);

    if (!resultado.ok) {
      notificaciones.aviso(resultado.error);
      return;
    }

    const { partida, aviso } = resultado;
    ranaSeleccionadaId = null;
    almacen.actualizar({ partida });

    if (partida.estacion <= anterior.estacion) {
      return;
    }

    const nuevas = partida.ciguenas.length - anterior.ciguenas.length;

    if (aviso) {
      notificaciones.aviso(`Empieza la estación ${partida.estacion}. ${aviso}`);
    } else if (nuevas > 0) {
      notificaciones.info(
        `Empieza la estación ${partida.estacion}: aparecen ${nuevas} ${nuevas === 1 ? 'cigüeña' : 'cigüeñas'}.`,
      );
    } else if (partida.estacion > ESTACIONES_CON_APARICION) {
      notificaciones.info(`Empieza la estación ${partida.estacion}. No aparecen cigüeñas.`);
    } else {
      notificaciones.info(`Empieza la estación ${partida.estacion}.`);
    }
  }

  async function volverAElegirMapa({ confirmar }) {
    if (confirmar && almacen.obtenerEstado().fase === 'partida') {
      const confirmado = await dialogoConfirmar(
        'Abandonar la partida',
        'Se perderá el progreso de la partida actual. El mapa guardado no se modifica.',
        {
          textoAceptar: 'Abandonar',
          textoCancelar: 'Seguir jugando',
          peligro: true,
        },
      );

      if (!confirmado) {
        return;
      }
    }

    ranaSeleccionadaId = null;
    almacen.actualizar({ fase: 'mapa', mapa: null, partida: null });
    refrescarSelector();
  }

  const entradaImportar = porId('entrada-importar-juego');
  entradaImportar.addEventListener('change', async (evento) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';

    if (!archivo) {
      return;
    }

    try {
      const mapa = await importarDocumentoDesdeArchivo(archivo);
      adoptarMapa(mapa, `Plantilla «${mapa.nombre}» importada.`);
    } catch (error) {
      notificaciones.error(error.message);
    }
  });

  porId('btn-juego-alejar').addEventListener('click', () => renderizador.alejar());
  porId('btn-juego-acercar').addEventListener('click', () => renderizador.acercar());
  porId('btn-juego-encajar').addEventListener('click', () => renderizador.encajar());
  porId('btn-juego-ajustes').addEventListener('click', () => {
    const estado = almacen.obtenerEstado();

    if (!estado.mapa) {
      return;
    }

    panelAjustesVista.abrir({
      mapa: estado.mapa,
      preferencias: estado.preferenciasVista,
    });
  });

  function alPulsarTecla(evento) {
    if (evento.key !== 'Escape' || !ranaSeleccionadaId) {
      return;
    }

    if (document.querySelector('dialog[open]')) {
      return;
    }

    ranaSeleccionadaId = null;
    renderizador.solicitarInteraccion();
  }

  window.addEventListener('keydown', alPulsarTecla);

  let ultimaFase = null;
  let ultimoMapaId = null;
  let ultimaPartidaPanel = null;

  const desuscribir = almacen.suscribir((estado) => {
    const cambioFase = estado.fase !== ultimaFase;
    const cambioMapa = (estado.mapa?.id ?? null) !== ultimoMapaId;
    ultimaFase = estado.fase;
    ultimoMapaId = estado.mapa?.id ?? null;

    if (estado.fase !== 'partida' || !estado.partida) {
      ranaSeleccionadaId = null;
    } else if (ranaSeleccionadaId) {
      const ranaTurno = ranaDelTurno(estado.partida);

      if (!ranaTurno || ranaTurno.id !== ranaSeleccionadaId) {
        ranaSeleccionadaId = null;
      }
    }

    porId('paso-mapa').hidden = estado.fase !== 'mapa';
    porId('paso-preparacion').hidden = estado.fase !== 'preparacion';
    porId('paso-partida').hidden = estado.fase !== 'partida';

    if (estado.fase === 'preparacion') {
      preparacion.actualizar(estado);
    }

    if (
      estado.fase === 'partida' &&
      estado.partida &&
      estado.partida !== ultimaPartidaPanel
    ) {
      panelPartida.actualizar(estado);
    }

    ultimaPartidaPanel = estado.fase === 'partida' ? estado.partida : null;

    renderizador.solicitarMapa();
    renderizador.solicitarInteraccion();
    sincronizacionFondo.sincronizar(estado.mapa);

    if (estado.fase === 'partida' && estado.mapa) {
      document.title = `${estado.mapa.nombre} · Jugar · La Guerrilla del pantano`;
    } else if (estado.fase === 'preparacion' && estado.mapa) {
      document.title = `${estado.mapa.nombre} · Preparar partida · La Guerrilla del pantano`;
    } else {
      document.title = 'La Guerrilla del pantano · Jugar';
    }

    if (estado.fase === 'partida' && (cambioFase || cambioMapa)) {
      renderizador.encajar();
      requestAnimationFrame(() => renderizador.encajar());
    }
  });

  refrescarSelector();

  return {
    destruir() {
      desuscribir();
      window.removeEventListener('keydown', alPulsarTecla);
      navegacion.destruir();
      renderizador.destruir();
    },
  };
}
