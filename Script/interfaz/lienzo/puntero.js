/**
 * Gestión de puntero, pintado, rectángulos, cuadrantes y arrastre del lienzo.
 */

import { COLORES_CUADRANTE, MARCADOR_SPAWN, obtenerElementoPintado } from '../../dominio/constantes/terrenos.js';
import { obtenerCuadranteDeCasilla } from '../../dominio/reglas/cuadrantes.js';
import { validarCuadrante } from '../../dominio/modelo/cuadrante.js';
import {
  celdasDeLinea,
  limitar,
  rectanguloEntreCasillas,
} from '../../utilidades/geometria.js';
import { obtenerInfoCasilla } from '../../estado/selectores.js';
import { esCampoDeTexto } from '../utilidadesDom.js';

/**
 * @param {Object} opciones
 * @param {HTMLCanvasElement} opciones.canvas
 * @param {ReturnType<import('./renderizador.js').crearRenderizador>} opciones.renderizador
 * @param {ReturnType<import('../../estado/almacen.js').crearAlmacen>} opciones.almacen
 * @param {{editor:ReturnType<import('../../estado/acciones/accionesEditor.js').crearAccionesEditor>,mapa:ReturnType<import('../../estado/acciones/accionesMapa.js').crearAccionesMapa>,cuadrantes:ReturnType<import('../../estado/acciones/accionesCuadrantes.js').crearAccionesCuadrantes>,fondo:ReturnType<import('../../estado/acciones/accionesFondo.js').crearAccionesFondo>}} opciones.acciones
 * @param {(info:ReturnType<import('../../estado/selectores.js').obtenerInfoCasilla>|null)=>void} [opciones.alMoverCelda]
 * @param {(mensaje:string)=>void} [opciones.alAvisar]
 */
export function crearPuntero({
  canvas,
  renderizador,
  almacen,
  acciones,
  alMoverCelda = () => {},
  alAvisar = () => {},
}) {
  /** @type {null | {tipo:string, [clave:string]: any}} */
  let arrastre = null;
  let espacioPulsado = false;
  let ultimaHerramienta = almacen.obtenerEstado().herramienta;
  let ultimaCelda = null;
  let historialTrazoIniciado = false;

  function posicionEvento(evento) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: limitar(evento.clientX - rect.left, 0, rect.width),
      y: limitar(evento.clientY - rect.top, 0, rect.height),
    };
  }

  function casillaEvento(evento) {
    const posicion = posicionEvento(evento);
    const casilla = renderizador.convertirPantallaACasilla(posicion.x, posicion.y);
    return {
      x: casilla.x,
      y: casilla.y,
      fraccionX: casilla.fraccionX,
      fraccionY: casilla.fraccionY,
      pantallaX: posicion.x,
      pantallaY: posicion.y,
    };
  }

  function puntoMapa(evento) {
    const casilla = casillaEvento(evento);
    return {
      x: casilla.x + casilla.fraccionX,
      y: casilla.y + casilla.fraccionY,
    };
  }

  function casillaDentro(casilla) {
    const mapa = almacen.obtenerEstado().mapa;
    return Boolean(
      mapa &&
        casilla.x >= 0 &&
        casilla.y >= 0 &&
        casilla.x < mapa.ancho &&
        casilla.y < mapa.alto,
    );
  }

  function casillaLimitada(evento) {
    const mapa = almacen.obtenerEstado().mapa;

    if (!mapa) {
      return null;
    }

    const casilla = casillaEvento(evento);
    return {
      x: limitar(casilla.x, 0, mapa.ancho - 1),
      y: limitar(casilla.y, 0, mapa.alto - 1),
    };
  }

  function actualizarHover(evento) {
    const casilla = casillaEvento(evento);

    if (!casillaDentro(casilla)) {
      renderizador.establecerCeldaHover(null);
      alMoverCelda(null);
      return;
    }

    renderizador.establecerCeldaHover({ x: casilla.x, y: casilla.y });
    alMoverCelda(obtenerInfoCasilla(almacen.obtenerEstado(), casilla.x, casilla.y));
  }

  function elementoActivo() {
    return almacen.obtenerEstado().elementoSeleccionado;
  }

  function pintarCasillas(celdas) {
    if (celdas.length === 0) {
      return;
    }

    const estado = almacen.obtenerEstado();
    const cambio =
      estado.herramienta === 'borrador'
        ? acciones.mapa.borrar(celdas, { registrar: !historialTrazoIniciado })
        : acciones.mapa.pintar(celdas, elementoActivo(), {
            registrar: !historialTrazoIniciado,
          });

    if (cambio) {
      historialTrazoIniciado = true;
    }
  }

  function iniciarTrazo(casilla) {
    historialTrazoIniciado = false;
    ultimaCelda = { x: casilla.x, y: casilla.y };
    pintarCasillas([{ x: casilla.x, y: casilla.y }]);
  }

  function continuarTrazo(casilla) {
    if (!ultimaCelda) {
      iniciarTrazo(casilla);
      return;
    }

    if (casilla.x === ultimaCelda.x && casilla.y === ultimaCelda.y) {
      return;
    }

    const celdas = celdasDeLinea(
      ultimaCelda.x,
      ultimaCelda.y,
      casilla.x,
      casilla.y,
    ).slice(1);

    ultimaCelda = { x: casilla.x, y: casilla.y };
    pintarCasillas(celdas);
  }

  function rectanguloDesde(casillaInicio, casillaActual) {
    const mapa = almacen.obtenerEstado().mapa;
    const actual = {
      x: limitar(casillaActual.x, 0, mapa.ancho - 1),
      y: limitar(casillaActual.y, 0, mapa.alto - 1),
    };
    return rectanguloEntreCasillas(casillaInicio, actual);
  }

  function actualizarPreviaRectangulo(rectangulo) {
    const estado = almacen.obtenerEstado();
    const elemento = obtenerElementoPintado(
      estado.herramienta === 'borrador'
        ? estado.mapa.terrenoBase
        : estado.elementoSeleccionado,
    );

    renderizador.establecerPrevisualizacion({
      tipo: 'terreno',
      rect: rectangulo,
      color: elemento?.color ?? '#ffffff',
    });
  }

  function actualizarPreviaCuadrante(rectangulo) {
    const mapa = almacen.obtenerEstado().mapa;
    const error = validarCuadrante(
      { id: 'previa', ...rectangulo },
      mapa.cuadrantes,
      mapa.ancho,
      mapa.alto,
    );

    renderizador.establecerPrevisualizacion({
      tipo: 'cuadrante',
      rect: rectangulo,
      color: COLORES_CUADRANTE[mapa.cuadrantes.length % COLORES_CUADRANTE.length],
      valido: !error,
    });
  }

  function actualizarCursor() {
    if (arrastre?.tipo === 'pan') {
      canvas.style.cursor = 'grabbing';
      return;
    }

    if (espacioPulsado) {
      canvas.style.cursor = 'grab';
      return;
    }

    const cursores = {
      pincel: 'crosshair',
      cubo: 'crosshair',
      rectangulo: 'crosshair',
      borrador: 'cell',
      cuentagotas: 'copy',
      seleccion: 'pointer',
      cuadrante: 'crosshair',
      moverFondo: 'move',
    };

    canvas.style.cursor = cursores[almacen.obtenerEstado().herramienta] ?? 'default';
  }

  function cancelarArrastre() {
    arrastre = null;
    ultimaCelda = null;
    renderizador.establecerPrevisualizacion(null);
    actualizarCursor();
  }

  function alPulsar(evento) {
    const estado = almacen.obtenerEstado();

    if (!estado.mapa) {
      return;
    }

    if (evento.button === 1 || (evento.button === 0 && espacioPulsado)) {
      evento.preventDefault();
      const camara = renderizador.obtenerCamara();
      arrastre = {
        tipo: 'pan',
        inicioX: evento.clientX,
        inicioY: evento.clientY,
        camaraX: camara.x,
        camaraY: camara.y,
      };
      canvas.setPointerCapture(evento.pointerId);
      actualizarCursor();
      return;
    }

    if (evento.button !== 0) {
      return;
    }

    const mapa = estado.mapa;
    const casillaReal = casillaEvento(evento);
    const dentroDelMapa = casillaDentro(casillaReal);

    // La herramienta de selección limpia la selección al hacer clic fuera.
    if (estado.herramienta === 'seleccion' && !dentroDelMapa) {
      acciones.editor.limpiarSeleccion();
      return;
    }

    // Las herramientas de dibujo deben empezar dentro del mapa. Mover fondo
    // puede comenzar en cualquier punto del lienzo.
    if (estado.herramienta !== 'moverFondo' && !dentroDelMapa) {
      return;
    }

    const casilla = {
      x: limitar(casillaReal.x, 0, mapa.ancho - 1),
      y: limitar(casillaReal.y, 0, mapa.alto - 1),
    };

    evento.preventDefault();
    canvas.setPointerCapture(evento.pointerId);

    switch (estado.herramienta) {
      case 'pincel':
      case 'borrador': {
        arrastre = { tipo: 'trazo' };
        iniciarTrazo(casilla);
        break;
      }

      case 'cubo': {
        acciones.mapa.rellenar(casilla.x, casilla.y, elementoActivo(), { registrar: true });
        break;
      }

      case 'cuentagotas': {
        const indice = casilla.y * estado.mapa.ancho + casilla.x;
        const esSpawn = estado.mapa.casillasSpawn?.[indice] === true;
        const idElemento = esSpawn ? MARCADOR_SPAWN.id : estado.mapa.terrenos[indice];
        acciones.editor.seleccionarElemento(idElemento);
        acciones.editor.seleccionarHerramienta('pincel');
        const cuadrante = obtenerCuadranteDeCasilla(estado.mapa, casilla.x, casilla.y);
        actionsSeleccionCuadrante(cuadrante);
        break;
      }

      case 'seleccion': {
        acciones.editor.seleccionarCasilla({ x: casilla.x, y: casilla.y });
        break;
      }

      case 'rectangulo': {
        arrastre = { tipo: 'rectangulo', inicio: casilla };
        actualizarPreviaRectangulo(rectanguloEntreCasillas(casilla, casilla));
        break;
      }

      case 'cuadrante': {
        arrastre = { tipo: 'cuadrante', inicio: casilla };
        actualizarPreviaCuadrante(rectanguloEntreCasillas(casilla, casilla));
        break;
      }

      case 'moverFondo': {
        const fondo = estado.mapa.fondo;

        if (!fondo.imagen) {
          alAvisar('Carga una imagen de fondo antes de moverla.');
          break;
        }

        if (!fondo.visible) {
          acciones.fondo.cambiarVisibilidad(true, { registrar: true });
        }

        const punto = puntoMapa(evento);
        arrastre = {
          tipo: 'fondo',
          ultimoX: punto.x,
          ultimoY: punto.y,
          historialIniciado: false,
        };
        break;
      }

      default: {
        arrastre = { tipo: 'trazo' };
        iniciarTrazo(casilla);
      }
    }
  }

  function alMover(evento) {
    if (arrastre?.tipo === 'pan') {
      const camara = renderizador.obtenerCamara();
      camara.x = arrastre.camaraX + (evento.clientX - arrastre.inicioX);
      camara.y = arrastre.camaraY + (evento.clientY - arrastre.inicioY);
      renderizador.solicitarTodo();
      return;
    }

    if (arrastre?.tipo === 'fondo') {
      const punto = puntoMapa(evento);
      const dx = punto.x - arrastre.ultimoX;
      const dy = punto.y - arrastre.ultimoY;

      if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
        return;
      }

      const cambio = acciones.fondo.mover(dx, dy, {
        registrar: !arrastre.historialIniciado,
      });

      if (cambio) {
        arrastre.historialIniciado = true;
      }

      arrastre.ultimoX = punto.x;
      arrastre.ultimoY = punto.y;
      return;
    }

    actualizarHover(evento);

    if (!arrastre) {
      return;
    }

    const casilla = casillaLimitada(evento);

    if (!casilla) {
      return;
    }

    if (arrastre.tipo === 'trazo') {
      continuarTrazo(casilla);
      return;
    }

    if (arrastre.tipo === 'rectangulo') {
      actualizarPreviaRectangulo(rectanguloDesde(arrastre.inicio, casilla));
      return;
    }

    if (arrastre.tipo === 'cuadrante') {
      actualizarPreviaCuadrante(rectanguloDesde(arrastre.inicio, casilla));
    }
  }

  function actionsSeleccionCuadrante(cuadrante) {
    acciones.editor.seleccionarCuadrante(cuadrante?.id ?? null);
  }

  function alSoltar(evento) {
    const estado = almacen.obtenerEstado();

    if (canvas.hasPointerCapture(evento.pointerId)) {
      canvas.releasePointerCapture(evento.pointerId);
    }

    if (!arrastre) {
      return;
    }

    if (arrastre.tipo === 'rectangulo') {
      const casilla = casillaLimitada(evento);

      if (casilla && estado.mapa) {
        acciones.mapa.pintarRectangulo(
          rectanguloDesde(arrastre.inicio, casilla),
          elementoActivo(),
          { registrar: true },
        );
      }
    } else if (arrastre.tipo === 'cuadrante') {
      const casilla = casillaLimitada(evento);

      if (casilla && estado.mapa) {
        const rectangulo = rectanguloDesde(arrastre.inicio, casilla);
        const cuadranteExistente = obtenerCuadranteDeCasilla(
          estado.mapa,
          rectangulo.x,
          rectangulo.y,
        );

        if (
          rectangulo.ancho === 1 &&
          rectangulo.alto === 1 &&
          cuadranteExistente
        ) {
          acciones.editor.seleccionarCuadrante(cuadranteExistente.id);
        } else {
          const resultado = acciones.cuadrantes.dibujar(rectangulo);

          if (!resultado.ok) {
            alAvisar(resultado.error);
          }
        }
      }
    }

    cancelarArrastre();
  }

  function alCancelar(evento) {
    if (canvas.hasPointerCapture(evento.pointerId)) {
      canvas.releasePointerCapture(evento.pointerId);
    }

    cancelarArrastre();
  }

  function alSalir() {
    if (!arrastre) {
      renderizador.establecerCeldaHover(null);
      alMoverCelda(null);
    }
  }

  function alRueda(evento) {
    if (!almacen.obtenerEstado().mapa) {
      return;
    }

    evento.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const factor = evento.deltaY < 0 ? 1.15 : 1 / 1.15;
    renderizador.zoomEnPunto(factor, evento.clientX - rect.left, evento.clientY - rect.top);
  }

  function alTeclaPulsada(evento) {
    if (
      evento.code !== 'Space' ||
      document.querySelector('dialog[open]') ||
      esCampoDeTexto(evento.target)
    ) {
      return;
    }

    evento.preventDefault();
    espacioPulsado = true;
    actualizarCursor();
  }

  function alTeclaSoltada(evento) {
    if (evento.code !== 'Space') {
      return;
    }

    espacioPulsado = false;
    actualizarCursor();
  }

  function alPerderFoco() {
    espacioPulsado = false;
    actualizarCursor();
  }

  canvas.addEventListener('pointerdown', alPulsar);
  canvas.addEventListener('pointermove', alMover);
  canvas.addEventListener('pointerup', alSoltar);
  canvas.addEventListener('pointercancel', alCancelar);
  canvas.addEventListener('pointerleave', alSalir);
  canvas.addEventListener('wheel', alRueda, { passive: false });
  window.addEventListener('keydown', alTeclaPulsada);
  window.addEventListener('keyup', alTeclaSoltada);
  window.addEventListener('blur', alPerderFoco);

  const desuscribir = almacen.suscribir((estado) => {
    if (estado.herramienta !== ultimaHerramienta) {
      ultimaHerramienta = estado.herramienta;
      cancelarArrastre();
    }

    if (!estado.mapa) {
      renderizador.establecerCeldaHover(null);
      renderizador.establecerPrevisualizacion(null);
      alMoverCelda(null);
    }

    actualizarCursor();
  });

  actualizarCursor();

  return {
    destruir() {
      canvas.removeEventListener('pointerdown', alPulsar);
      canvas.removeEventListener('pointermove', alMover);
      canvas.removeEventListener('pointerup', alSoltar);
      canvas.removeEventListener('pointercancel', alCancelar);
      canvas.removeEventListener('pointerleave', alSalir);
      canvas.removeEventListener('wheel', alRueda);
      window.removeEventListener('keydown', alTeclaPulsada);
      window.removeEventListener('keyup', alTeclaSoltada);
      window.removeEventListener('blur', alPerderFoco);
      desuscribir();
    },
  };
}
