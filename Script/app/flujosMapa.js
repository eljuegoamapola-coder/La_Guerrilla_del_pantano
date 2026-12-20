/**
 * Flujos de archivo y ciclo de vida de la plantilla:
 * nuevo, abrir, guardar, exportar, importar y ejemplo.
 */

import { evaluarMapa } from '../dominio/servicios/validacionMapa.js';
import { analizarSpawns, reconciliarNumeracionSpawns } from '../dominio/reglas/spawns.js';
import {
  dialogoAbrirPlantilla,
  dialogoConfirmar,
  dialogoNuevoMapa,
} from '../interfaz/componentes/dialogos.js';
import {
  cargarDocumentoDesdeUrl,
  exportarDocumentoComoArchivo,
  importarDocumentoDesdeArchivo,
} from '../infraestructura/archivosJson.js';
import {
  cargarPlantilla,
  eliminarPlantilla,
  guardarPlantilla,
  guardarSesion,
  listarPlantillas,
} from '../infraestructura/almacenamientoLocal.js';

const RUTA_EJEMPLO = './Recurso/plantillas/ejemplo-16x16.json';

/**
 * @param {Object} opciones
 * @param {ReturnType<import('../estado/almacen.js').crearAlmacen>} opciones.almacen
 * @param {{mapa:ReturnType<import('../estado/acciones/accionesMapa.js').crearAccionesMapa>, spawns:ReturnType<import('../estado/acciones/accionesSpawns.js').crearAccionesSpawns>}} opciones.acciones
 * @param {ReturnType<import('../interfaz/lienzo/renderizador.js').crearRenderizador>} opciones.renderizador
 * @param {ReturnType<import('../interfaz/componentes/notificaciones.js').crearNotificaciones>} opciones.notificaciones
 * @param {ReturnType<import('./autoguardado.js').crearAutoguardado>} opciones.autoguardado
 */
export function crearFlujosMapa({
  almacen,
  acciones,
  renderizador,
  notificaciones,
  autoguardado,
}) {
  async function confirmarReemplazo() {
    if (!almacen.obtenerEstado().mapa) {
      return true;
    }

    return dialogoConfirmar(
      'Reemplazar el mapa actual',
      'Se cerrará el mapa que tienes abierto. Si quieres conservarlo, cancela y usa Guardar o Exportar antes de continuar.',
      {
        textoAceptar: 'Reemplazar',
        textoCancelar: 'Seguir editando',
        peligro: true,
      },
    );
  }

  function ajustarVista() {
    renderizador.encajar();
    requestAnimationFrame(() => renderizador.encajar());
  }

  function contarSpawnsPendientes(documento) {
    return analizarSpawns(documento).sinNumeroCasilla;
  }

  async function resolverNumeracionSpawns(documento) {
    const pendientes = contarSpawnsPendientes(documento);

    if (pendientes === 0) {
      return documento;
    }

    const numerar = await dialogoConfirmar(
      'Casillas de spawn sin número',
      `Hay ${pendientes} ${pendientes === 1 ? 'casilla de spawn sin número de casilla' : 'casillas de spawn sin número de casilla'}. ¿Quieres numerarlas automáticamente por cuadrante (1, 2, 3...) en orden de lectura?`,
      { textoAceptar: 'Numerar automáticamente', textoCancelar: 'Dejar sin número' },
    );

    return numerar ? reconciliarNumeracionSpawns(documento) : documento;
  }

  async function adoptarDocumento(documento, mensaje) {
    const documentoFinal = await resolverNumeracionSpawns(documento);
    acciones.mapa.cargar(documentoFinal);
    autoguardado.persistirDocumentoActual();
    ajustarVista();
    notificaciones.exito(mensaje);
  }

  async function nuevoMapa() {
    if (!(await confirmarReemplazo())) {
      return;
    }

    const opciones = await dialogoNuevoMapa();

    if (!opciones) {
      return;
    }

    try {
      acciones.mapa.crear(opciones);
      autoguardado.persistirDocumentoActual();
      ajustarVista();
      notificaciones.exito('Mapa creado. Ya puedes pintar y definir cuadrantes.');
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  async function abrirPlantilla() {
    while (true) {
      let plantillas;

      try {
        plantillas = listarPlantillas();
      } catch (error) {
        notificaciones.error(error.message);
        return;
      }

      const seleccion = await dialogoAbrirPlantilla(plantillas);

      if (!seleccion) {
        return;
      }

      if (seleccion.accion === 'importar') {
        document.getElementById('entrada-importar')?.click();
        return;
      }

      if (seleccion.accion === 'eliminar') {
        const confirmado = await dialogoConfirmar(
          'Eliminar plantilla',
          'Esta acción borra la plantilla de la biblioteca del navegador de forma permanente.',
          { textoAceptar: 'Eliminar', peligro: true },
        );

        if (confirmado) {
          try {
            eliminarPlantilla(seleccion.id);
            notificaciones.exito('Plantilla eliminada.');
          } catch (error) {
            notificaciones.error(error.message);
          }
        }

        continue;
      }

      if (seleccion.accion === 'abrir') {
        try {
          const documento = cargarPlantilla(seleccion.id);

          if (!documento) {
            notificaciones.error('La plantilla ya no está disponible.');
            continue;
          }

          if (!(await confirmarReemplazo())) {
            return;
          }

          await adoptarDocumento(documento, `Plantilla “${documento.nombre}” abierta.`);
        } catch (error) {
          notificaciones.error(error.message);
        }

        return;
      }
    }
  }

  function guardarMapa() {
    const mapa = almacen.obtenerEstado().mapa;

    if (!mapa) {
      return;
    }

    try {
      guardarPlantilla(mapa);
      guardarSesion(mapa);
      almacen.marcarGuardado();
      notificaciones.exito('Plantilla guardada en la biblioteca del navegador.');
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  async function exportarMapa() {
    const mapa = almacen.obtenerEstado().mapa;

    if (!mapa) {
      return;
    }

    const evaluacion = evaluarMapa(mapa);

    if (!evaluacion.valido) {
      const continuar = await dialogoConfirmar(
        'Exportar con avisos',
        'La plantilla todavía tiene errores de cobertura o casillas de spawn fuera de cuadrante. Puedes exportar el borrador igualmente.',
        {
          textoAceptar: 'Exportar igualmente',
          textoCancelar: 'Revisar',
          peligro: true,
        },
      );

      if (!continuar) {
        return;
      }
    }

    try {
      const nombre = exportarDocumentoComoArchivo(mapa);
      notificaciones.exito(`Plantilla exportada como ${nombre}.`);
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  async function importarArchivo(archivo) {
    try {
      const documento = await importarDocumentoDesdeArchivo(archivo);

      if (!(await confirmarReemplazo())) {
        return;
      }

      await adoptarDocumento(documento, `Plantilla “${documento.nombre}” importada.`);
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  async function cargarEjemplo() {
    if (!(await confirmarReemplazo())) {
      return;
    }

    try {
      const documento = await cargarDocumentoDesdeUrl(RUTA_EJEMPLO);
      await adoptarDocumento(documento, 'Plantilla de ejemplo cargada.');
    } catch (error) {
      notificaciones.error(error.message);
    }
  }

  async function revisarNumeracionInicial() {
    const mapa = almacen.obtenerEstado().mapa;

    if (!mapa || contarSpawnsPendientes(mapa) === 0) {
      return;
    }

    const numerar = await dialogoConfirmar(
      'Casillas de spawn sin número',
      'La plantilla recuperada tiene casillas de spawn sin número de casilla. ¿Quieres numerarlas automáticamente por cuadrante (1, 2, 3...) en orden de lectura?',
      { textoAceptar: 'Numerar automáticamente', textoCancelar: 'Dejar sin número' },
    );

    if (numerar) {
      acciones.spawns.numerarPendientes();
    }
  }

  return {
    nuevoMapa,
    abrirPlantilla,
    guardarMapa,
    exportarMapa,
    importarArchivo,
    cargarEjemplo,
    revisarNumeracionInicial,
  };
}
