/**
 * Composición de la aplicación: crea almacén, acciones, interfaz y servicios.
 * Este es el único archivo que conoce todas las capas.
 */

import { crearAlmacen, crearEstadoInicial } from '../estado/almacen.js';
import { crearAccionesEditor } from '../estado/acciones/accionesEditor.js';
import { crearAccionesMapa } from '../estado/acciones/accionesMapa.js';
import { crearAccionesCuadrantes } from '../estado/acciones/accionesCuadrantes.js';
import { crearAccionesSpawns } from '../estado/acciones/accionesSpawns.js';
import { crearAccionesFondo } from '../estado/acciones/accionesFondo.js';
import { obtenerCuadranteSeleccionado } from '../estado/selectores.js';
import { crearRenderizador } from '../interfaz/lienzo/renderizador.js';
import { crearPuntero } from '../interfaz/lienzo/puntero.js';
import { crearAtajos } from '../interfaz/lienzo/atajos.js';
import { crearNotificaciones } from '../interfaz/componentes/notificaciones.js';
import { crearBarraSuperior } from '../interfaz/componentes/barraSuperior.js';
import { crearBarraHerramientas } from '../interfaz/componentes/barraHerramientas.js';
import { crearPaletaTerrenos } from '../interfaz/componentes/paletaTerrenos.js';
import { crearPanelCuadrantes } from '../interfaz/componentes/panelCuadrantes.js';
import { crearPanelPropiedades } from '../interfaz/componentes/panelPropiedades.js';
import { crearPanelFondo } from '../interfaz/componentes/panelFondo.js';
import { crearPanelValidacion } from '../interfaz/componentes/panelValidacion.js';
import { crearBarraEstado } from '../interfaz/componentes/barraEstado.js';
import { cargarSesion } from '../infraestructura/almacenamientoLocal.js';
import { crearAutoguardado } from './autoguardado.js';
import { crearSincronizacionFondo } from './sincronizacionFondo.js';
import { crearFlujosMapa } from './flujosMapa.js';
import { crearFlujosCuadrantes } from './flujosCuadrantes.js';
import { crearFlujosFondo } from './flujosFondo.js';

/**
 * Inicia la aplicación completa.
 */
export function iniciarAplicacion() {
  const porId = (id) => {
    const elemento = document.getElementById(id);

    if (!elemento) {
      throw new Error(`Falta el elemento #${id} en main.html`);
    }

    return elemento;
  };

  const almacen = crearAlmacen(crearEstadoInicial());
  const notificaciones = crearNotificaciones(porId('capa-notificaciones'));

  let barraSuperior = null;
  let barraEstado = null;

  const renderizador = crearRenderizador({
    canvasMapa: porId('lienzo-mapa'),
    canvasInteraccion: porId('lienzo-interaccion'),
    contenedor: porId('area-lienzo'),
    obtenerEstado: () => almacen.obtenerEstado(),
    alCambiarVista: (camara) => {
      barraSuperior?.actualizarZoom(camara.escala);
      barraEstado?.actualizarZoom(camara.escala);
    },
  });

  renderizador.iniciar();

  try {
    const sesion = cargarSesion();

    if (sesion) {
      almacen.reemplazarDocumento(sesion);
    }
  } catch (error) {
    notificaciones.error(error.message);
  }

  const acciones = {
    editor: crearAccionesEditor(almacen),
    mapa: crearAccionesMapa(almacen),
    cuadrantes: crearAccionesCuadrantes(almacen),
    spawns: crearAccionesSpawns(almacen),
    fondo: crearAccionesFondo(almacen),
  };

  const autoguardado = crearAutoguardado({ almacen, notificaciones });
  const sincronizacionFondo = crearSincronizacionFondo({ renderizador, notificaciones });
  const flujosMapa = crearFlujosMapa({
    almacen,
    acciones,
    renderizador,
    notificaciones,
    autoguardado,
  });
  const flujosCuadrantes = crearFlujosCuadrantes({
    almacen,
    accionesCuadrantes: acciones.cuadrantes,
    notificaciones,
  });
  const flujosFondo = crearFlujosFondo({
    accionesFondo: acciones.fondo,
    notificaciones,
  });

  barraSuperior = crearBarraSuperior({
    contenedor: porId('contenedor-barra-superior'),
    renderizador,
    acciones,
    accionesArchivo: {
      nuevo: flujosMapa.nuevoMapa,
      abrir: flujosMapa.abrirPlantilla,
      guardar: flujosMapa.guardarMapa,
      exportar: flujosMapa.exportarMapa,
      importar: () => porId('entrada-importar').click(),
    },
  });

  const barraHerramientas = crearBarraHerramientas({
    contenedor: porId('contenedor-herramientas'),
    acciones: acciones.editor,
  });

  const paletaTerrenos = crearPaletaTerrenos({
    contenedor: porId('contenedor-terrenos'),
    acciones: acciones.editor,
  });

  const panelCuadrantes = crearPanelCuadrantes({
    contenedor: porId('contenedor-cuadrantes'),
    acciones: acciones.editor,
    alGenerarRejilla: flujosCuadrantes.generarRejillaCuadrantes,
  });

  const panelPropiedades = crearPanelPropiedades({
    contenedor: porId('contenedor-propiedades'),
    almacen,
    accionesMapa: acciones.mapa,
    accionesCuadrantes: acciones.cuadrantes,
    accionesSpawns: acciones.spawns,
    accionesEditor: acciones.editor,
    obtenerCuadranteSeleccionado,
    alAvisar: (mensaje) => notificaciones.aviso(mensaje),
    alEliminarCuadrante: flujosCuadrantes.eliminarCuadrante,
  });

  const panelFondo = crearPanelFondo({
    contenedor: porId('contenedor-fondo'),
    accionesFondo: acciones.fondo,
    accionesEditor: acciones.editor,
    alCargarArchivo: flujosFondo.cargarFondoDesdeArchivo,
    alUsarTablero: flujosFondo.usarTableroEscaneado,
  });

  const panelValidacion = crearPanelValidacion({
    contenedor: porId('contenedor-validacion'),
  });

  barraEstado = crearBarraEstado(porId('contenedor-barra-estado'));

  const puntero = crearPuntero({
    canvas: porId('lienzo-interaccion'),
    renderizador,
    almacen,
    acciones,
    alMoverCelda: (info) => barraEstado.actualizarCelda(info),
    alAvisar: (mensaje) => notificaciones.aviso(mensaje),
  });

  const atajos = crearAtajos({ almacen, acciones, renderizador });

  let temporizadorPaneles = null;
  let ultimoMapa = Symbol('inicial');
  let ultimoIdMapa = Symbol('inicial');
  let ultimaSeleccion = Symbol('inicial');
  let ultimaCasillaSeleccionada = Symbol('inicial');
  let idMapaBarra = Symbol('inicial');

  function actualizarPaneles(estado) {
    panelCuadrantes.actualizar(estado);
    panelPropiedades.actualizar(estado);
    panelFondo.actualizar(estado);
    panelValidacion.actualizar(estado);
  }

  function programarPaneles(estado) {
    const cambioMapa = estado.mapa !== ultimoMapa;
    const cambioId = (estado.mapa?.id ?? null) !== ultimoIdMapa;
    const cambioSeleccion = estado.cuadranteSeleccionado !== ultimaSeleccion;
    const casilla = estado.casillaSeleccionada;
    const claveCasilla = casilla ? `${casilla.x},${casilla.y}` : null;
    const cambioCasilla = claveCasilla !== ultimaCasillaSeleccionada;

    ultimoMapa = estado.mapa;
    ultimoIdMapa = estado.mapa?.id ?? null;
    ultimaSeleccion = estado.cuadranteSeleccionado;
    ultimaCasillaSeleccionada = claveCasilla;

    if (!cambioMapa && !cambioId && !cambioSeleccion && !cambioCasilla) {
      return;
    }

    if (cambioId || cambioSeleccion || cambioCasilla) {
      if (temporizadorPaneles) {
        clearTimeout(temporizadorPaneles);
        temporizadorPaneles = null;
      }

      actualizarPaneles(estado);
      return;
    }

    if (temporizadorPaneles) {
      clearTimeout(temporizadorPaneles);
    }

    temporizadorPaneles = setTimeout(() => {
      temporizadorPaneles = null;
      actualizarPaneles(almacen.obtenerEstado());
    }, 120);
  }

  function actualizarEstadoVacio(estado) {
    porId('estado-vacio').hidden = Boolean(estado.mapa);
  }

  const desuscribir = almacen.suscribir((estado) => {
    barraSuperior.actualizar(estado);
    barraHerramientas.actualizar(estado);
    paletaTerrenos.actualizar(estado);
    barraEstado.actualizar(estado);
    actualizarEstadoVacio(estado);

    if ((estado.mapa?.id ?? null) !== idMapaBarra) {
      idMapaBarra = estado.mapa?.id ?? null;
      barraEstado.actualizarCelda(null);
      renderizador.establecerCeldaHover(null);
    }

    renderizador.solicitarMapa();
    renderizador.solicitarInteraccion();
    sincronizacionFondo.sincronizar(estado.mapa);
    programarPaneles(estado);

    document.title = estado.mapa
      ? `${estado.mapa.nombre} · La Guerrilla del pantano`
      : 'La Guerrilla del pantano · Editor de mapas';

    if (estado.mapa && estado.guardado === 'pendiente') {
      autoguardado.programar(estado.mapa);
    }
  });

  const entradaImportar = porId('entrada-importar');
  entradaImportar.addEventListener('change', (evento) => {
    const archivo = evento.target.files?.[0];
    evento.target.value = '';

    if (archivo) {
      flujosMapa.importarArchivo(archivo);
    }
  });

  porId('btn-crear-vacio').addEventListener('click', flujosMapa.nuevoMapa);
  porId('btn-ejemplo-vacio').addEventListener('click', flujosMapa.cargarEjemplo);
  porId('btn-importar-vacio').addEventListener('click', () => entradaImportar.click());

  function alSalir() {
    autoguardado.guardarAlSalir();
  }

  function alCambiarVisibilidad() {
    if (document.visibilityState === 'hidden') {
      autoguardado.guardarAlSalir();
    }
  }

  window.addEventListener('beforeunload', alSalir);
  document.addEventListener('visibilitychange', alCambiarVisibilidad);

  if (almacen.obtenerEstado().mapa) {
    renderizador.encajar();
    requestAnimationFrame(() => renderizador.encajar());
    flujosMapa.revisarNumeracionInicial();
  }

  return {
    destruir() {
      desuscribir();
      puntero.destruir();
      atajos.destruir();
      renderizador.destruir();
      autoguardado.destruir();
      window.removeEventListener('beforeunload', alSalir);
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);

      if (temporizadorPaneles) {
        clearTimeout(temporizadorPaneles);
      }
    },
  };
}
