/**
 * Renderizador del lienzo.
 * Mantiene la cámara, programa repintados y dibuja las capas.
 * Recibe el estado mediante una función inyectada para no acoplarse al almacén.
 */

import { TAMANO_CELDA_BASE } from '../../dominio/constantes/limites.js';
import { calcularCobertura, crearIndiceCuadrantes } from '../../dominio/reglas/cuadrantes.js';
import {
  dibujarBordeMapa,
  dibujarCaminosCiguenas,
  dibujarCeldaHover,
  dibujarCeldaSeleccionada,
  dibujarCiguenas,
  dibujarCobertura,
  dibujarCuadricula,
  dibujarCuadrantes,
  dibujarFondo,
  dibujarPrevisualizacion,
  dibujarRanas,
  dibujarResaltadoRana,
  dibujarSpawns,
  dibujarTerrenos,
  dibujarVegetaciones,
} from './capas.js';
import {
  crearCamara,
  encajarCamara,
  moverCamara,
  pantallaACasilla,
  tamanoCasillaEnPantalla,
  zoomEnPunto,
} from './camara.js';

/**
 * @param {Object} opciones
 * @param {HTMLCanvasElement} opciones.canvasMapa
 * @param {HTMLCanvasElement} opciones.canvasInteraccion
 * @param {HTMLElement} opciones.contenedor
 * @param {()=>import('../../estado/almacen.js').EstadoAplicacion} opciones.obtenerEstado
 * @param {(camara:import('./camara.js').Camara)=>void} [opciones.alCambiarVista]
 */
export function crearRenderizador({
  canvasMapa,
  canvasInteraccion,
  contenedor,
  obtenerEstado,
  alCambiarVista = () => {},
}) {
  const contextoMapa = canvasMapa.getContext('2d');
  const contextoInteraccion = canvasInteraccion.getContext('2d');

  if (!contextoMapa || !contextoInteraccion) {
    throw new Error('El navegador no permite crear el lienzo del editor.');
  }

  const camara = crearCamara();

  let vistaAncho = 0;
  let vistaAlto = 0;
  let dpr = 1;
  let imagenFondo = null;
  let imagenVegetacion = null;
  let imagenesCiguenas = {};
  let celdaHover = null;
  let previsualizacion = null;
  let mapaSucio = true;
  let interaccionSucio = true;
  let frame = null;
  let observador = null;
  let destruido = false;
  let encajarPendiente = false;

  function encajarEnVista() {
    const mapa = obtenerEstado().mapa;

    if (!mapa) {
      return;
    }

    encajarCamara(camara, mapa.ancho, mapa.alto, vistaAncho, vistaAlto, 42);
    solicitarTodo();
    notificarVista();
  }

  function ajustarTamano() {
    const rect = contenedor.getBoundingClientRect();
    const ancho = Math.max(0, Math.round(rect.width));
    const alto = Math.max(0, Math.round(rect.height));
    const nuevoDpr = Math.min(3, Math.max(1, window.devicePixelRatio || 1));

    if (ancho === vistaAncho && alto === vistaAlto && nuevoDpr === dpr) {
      return;
    }

    vistaAncho = ancho;
    vistaAlto = alto;
    dpr = nuevoDpr;

    for (const canvas of [canvasMapa, canvasInteraccion]) {
      canvas.width = Math.max(1, Math.round(vistaAncho * dpr));
      canvas.height = Math.max(1, Math.round(vistaAlto * dpr));
      canvas.style.width = `${vistaAncho}px`;
      canvas.style.height = `${vistaAlto}px`;
    }

    if (encajarPendiente && vistaAncho > 0 && vistaAlto > 0) {
      encajarPendiente = false;
      encajarEnVista();
      return;
    }

    solicitarTodo();
  }

  function prepararContexto(contexto) {
    contexto.setTransform(dpr, 0, 0, dpr, 0, 0);
    contexto.clearRect(0, 0, vistaAncho, vistaAlto);
  }

  function aplicarTransformacionMapa(contexto) {
    contexto.setTransform(
      dpr * camara.escala,
      0,
      0,
      dpr * camara.escala,
      dpr * camara.x,
      dpr * camara.y,
    );
  }

  function dibujarPapel(contexto) {
    contexto.setTransform(dpr, 0, 0, dpr, 0, 0);
    contexto.fillStyle = '#e8ece3';
    contexto.fillRect(0, 0, vistaAncho, vistaAlto);

    if (!obtenerEstado().mapa) {
      contexto.fillStyle = 'rgba(47, 70, 54, 0.16)';
      const separacion = 26;

      for (let x = separacion / 2; x < vistaAncho; x += separacion) {
        for (let y = separacion / 2; y < vistaAlto; y += separacion) {
          contexto.beginPath();
          contexto.arc(x, y, 1.1, 0, Math.PI * 2);
          contexto.fill();
        }
      }
    }
  }

  function dibujarMapa() {
    const estado = obtenerEstado();
    const mapa = estado.mapa;

    prepararContexto(contextoMapa);
    dibujarPapel(contextoMapa);

    if (!mapa) {
      return;
    }

    aplicarTransformacionMapa(contextoMapa);
    dibujarTerrenos(contextoMapa, mapa, estado.coloresTerreno ?? null);
    dibujarFondo(contextoMapa, mapa, imagenFondo, estado.fondoVista ?? null);

    if (estado.mostrarCuadricula) {
      dibujarCuadricula(contextoMapa, mapa.ancho, mapa.alto, camara.escala);
    }

    if (estado.mostrarCobertura) {
      const cobertura = calcularCobertura(mapa);

      if (cobertura.sinCubrir > 0 || cobertura.solapadas > 0) {
        dibujarCobertura(contextoMapa, mapa, cobertura);
      }
    }

    if (estado.mostrarSectores !== false) {
      dibujarCuadrantes(
        contextoMapa,
        mapa,
        estado.cuadranteSeleccionado,
        camara.escala,
      );
    }

    if (estado.mostrarCamposCiguenas !== false) {
      const indiceCuadrantes = crearIndiceCuadrantes(mapa);
      dibujarSpawns(contextoMapa, mapa, indiceCuadrantes, camara.escala);
    }

    if (
      estado.mostrarVegetaciones !== false &&
      Array.isArray(estado.vegetaciones) &&
      estado.vegetaciones.length > 0
    ) {
      dibujarVegetaciones(contextoMapa, estado.vegetaciones, camara.escala, imagenVegetacion);
    }

    if (
      estado.mostrarCiguenas !== false &&
      Array.isArray(estado.ciguenas) &&
      estado.ciguenas.length > 0
    ) {
      dibujarCaminosCiguenas(contextoMapa, estado.ciguenas, camara.escala);
      dibujarCiguenas(contextoMapa, estado.ciguenas, camara.escala, imagenesCiguenas);
    }

    if (
      estado.mostrarRanas !== false &&
      Array.isArray(estado.ranas) &&
      estado.ranas.length > 0
    ) {
      dibujarRanas(contextoMapa, estado.ranas, camara.escala);
    }

    dibujarBordeMapa(contextoMapa, mapa.ancho, mapa.alto, camara.escala);
  }

  function dibujarInteraccion() {
    const estado = obtenerEstado();

    prepararContexto(contextoInteraccion);

    if (!estado.mapa) {
      return;
    }

    aplicarTransformacionMapa(contextoInteraccion);

    if (estado.mostrarRanas !== false) {
      if (estado.ranaTurno) {
        dibujarResaltadoRana(
          contextoInteraccion,
          estado.ranaTurno,
          camara.escala,
          estado.ranaSeleccionadaId === estado.ranaTurno.id,
        );
      } else if (estado.ranaSeleccionada) {
        dibujarResaltadoRana(contextoInteraccion, estado.ranaSeleccionada, camara.escala, true);
      }
    }

    if (estado.casillaSeleccionada) {
      dibujarCeldaSeleccionada(
        contextoInteraccion,
        estado.casillaSeleccionada,
        camara.escala,
      );
    }

    if (celdaHover) {
      dibujarCeldaHover(contextoInteraccion, celdaHover, camara.escala);
    }

    if (previsualizacion) {
      dibujarPrevisualizacion(contextoInteraccion, previsualizacion, camara.escala);
    }
  }

  function programar() {
    if (frame !== null || destruido) {
      return;
    }

    frame = requestAnimationFrame(() => {
      frame = null;

      if (mapaSucio) {
        mapaSucio = false;
        dibujarMapa();
      }

      if (interaccionSucio) {
        interaccionSucio = false;
        dibujarInteraccion();
      }
    });
  }

  function solicitarMapa() {
    mapaSucio = true;
    programar();
  }

  function solicitarInteraccion() {
    interaccionSucio = true;
    programar();
  }

  function solicitarTodo() {
    mapaSucio = true;
    interaccionSucio = true;
    programar();
  }

  function notificarVista() {
    alCambiarVista(camara);
  }

  const renderizador = {
    iniciar() {
      ajustarTamano();

      if (typeof ResizeObserver !== 'undefined') {
        observador = new ResizeObserver(() => {
          ajustarTamano();
          solicitarTodo();
        });
        observador.observe(contenedor);
      } else {
        window.addEventListener('resize', ajustarTamano);
      }

      solicitarTodo();
    },

    destruir() {
      destruido = true;

      if (frame !== null) {
        cancelAnimationFrame(frame);
        frame = null;
      }

      observador?.disconnect();
      window.removeEventListener('resize', ajustarTamano);
    },

    solicitarMapa,
    solicitarInteraccion,
    solicitarTodo,

    encajar() {
      const mapa = obtenerEstado().mapa;

      if (!mapa) {
        return;
      }

      // Si el lienzo aún no tiene tamaño visible (por ejemplo, una sección
      // oculta), se encajará en cuanto el observador de tamaño lo mida.
      if (vistaAncho <= 0 || vistaAlto <= 0) {
        encajarPendiente = true;
        return;
      }

      encajarPendiente = false;
      encajarEnVista();
    },

    acercar(puntoX, puntoY) {
      const x = Number.isFinite(puntoX) ? puntoX : vistaAncho / 2;
      const y = Number.isFinite(puntoY) ? puntoY : vistaAlto / 2;
      zoomEnPunto(camara, 1.2, x, y);
      solicitarTodo();
      notificarVista();
    },

    alejar(puntoX, puntoY) {
      const x = Number.isFinite(puntoX) ? puntoX : vistaAncho / 2;
      const y = Number.isFinite(puntoY) ? puntoY : vistaAlto / 2;
      zoomEnPunto(camara, 1 / 1.2, x, y);
      solicitarTodo();
      notificarVista();
    },

    zoomEnPunto(factor, puntoX, puntoY) {
      zoomEnPunto(camara, factor, puntoX, puntoY);
      solicitarTodo();
      notificarVista();
    },

    mover(dx, dy) {
      moverCamara(camara, dx, dy);
      solicitarTodo();
    },

    refrescarVista() {
      notificarVista();
    },

    obtenerCamara() {
      return camara;
    },

    obtenerVista() {
      return { ancho: vistaAncho, alto: vistaAlto };
    },

    convertirPantallaACasilla(px, py) {
      return pantallaACasilla(camara, px, py);
    },

    tamanoCasillaEnPantalla() {
      return tamanoCasillaEnPantalla(camara);
    },

    establecerCeldaHover(celda) {
      const siguiente =
        celda && Number.isInteger(celda.x) && Number.isInteger(celda.y)
          ? { x: celda.x, y: celda.y }
          : null;

      if (
        siguiente?.x === celdaHover?.x &&
        siguiente?.y === celdaHover?.y
      ) {
        return;
      }

      celdaHover = siguiente;
      solicitarInteraccion();
    },

    establecerPrevisualizacion(previa) {
      previsualizacion = previa;
      solicitarInteraccion();
    },

    establecerImagenFondo(imagen) {
      imagenFondo = imagen;
      solicitarMapa();
    },

    establecerImagenesCiguena(imagenes) {
      imagenesCiguenas = imagenes && typeof imagenes === 'object' ? imagenes : {};
      solicitarMapa();
    },

    establecerImagenVegetacion(datos) {
      imagenVegetacion =
        datos && typeof datos === 'object' && datos.imagen && datos.recorte ? datos : null;
      solicitarMapa();
    },

    tamanoCeldaBase: TAMANO_CELDA_BASE,
  };

  return renderizador;
}
