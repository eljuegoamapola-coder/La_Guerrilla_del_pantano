/**
 * Persistencia en localStorage: sesión actual y biblioteca de plantillas.
 */

import {
  CLAVE_PLANTILLAS,
  CLAVE_PREFERENCIAS_VISTA,
  CLAVE_SESION,
  ESQUEMA_ACTUAL,
} from '../dominio/constantes/limites.js';
import {
  deserializarDocumento,
  prepararParaExportar,
} from '../dominio/servicios/serializacion.js';
import {
  crearPreferenciasVistaIniciales,
  normalizarPreferenciasVista,
} from '../dominio/reglas/preferenciasVista.js';

const PREFIJO_PLANTILLA = 'guerrilla-pantano:plantilla:';

function obtenerAlmacen() {
  try {
    const almacen = window.localStorage;
    const prueba = '__guerrilla_prueba__';
    almacen.setItem(prueba, '1');
    almacen.removeItem(prueba);
    return almacen;
  } catch {
    throw new Error(
      'El navegador no permite guardar datos localmente. Revisa la configuración de privacidad.',
    );
  }
}

/**
 * Serializa un documento para guardarlo.
 * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} mapa
 * @returns {string}
 */
function serializarParaGuardar(mapa) {
  return JSON.stringify({
    version: ESQUEMA_ACTUAL,
    guardadoEn: new Date().toISOString(),
    mapa: prepararParaExportar(mapa),
  });
}

/**
 * @param {string} texto
 * @returns {import('../dominio/modelo/mapa.js').DocumentoMapa}
 */
function leerEnvoltorio(texto) {
  const datos = JSON.parse(texto);
  const mapa = datos && typeof datos === 'object' && datos.mapa ? datos.mapa : datos;
  return deserializarDocumento(JSON.stringify(mapa));
}

/**
 * Guarda la sesión de trabajo actual.
 * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} mapa
 */
export function guardarSesion(mapa) {
  const almacen = obtenerAlmacen();

  try {
    almacen.setItem(CLAVE_SESION, serializarParaGuardar(mapa));
  } catch {
    throw new Error(
      'No hay espacio suficiente para autoguardar. Exporta la plantilla o elimina mapas guardados.',
    );
  }
}

/**
 * Recupera la última sesión, si existe.
 * @returns {import('../dominio/modelo/mapa.js').DocumentoMapa|null}
 */
export function cargarSesion() {
  const almacen = obtenerAlmacen();
  const texto = almacen.getItem(CLAVE_SESION);

  if (!texto) {
    return null;
  }

  try {
    return leerEnvoltorio(texto);
  } catch (error) {
    console.warn('La sesión guardada no se pudo recuperar:', error);
    almacen.removeItem(CLAVE_SESION);
    return null;
  }
}

export function borrarSesion() {
  obtenerAlmacen().removeItem(CLAVE_SESION);
}

/**
 * @typedef {{id:string, nombre:string, ancho:number, alto:number, actualizado:string}} ResumenPlantilla
 */

/**
 * @returns {ResumenPlantilla[]}
 */
export function listarPlantillas() {
  const almacen = obtenerAlmacen();
  const texto = almacen.getItem(CLAVE_PLANTILLAS);

  if (!texto) {
    return [];
  }

  try {
    const lista = JSON.parse(texto);

    if (!Array.isArray(lista)) {
      return [];
    }

    return lista
      .filter(
        (elemento) =>
          elemento &&
          typeof elemento.id === 'string' &&
          almacen.getItem(PREFIJO_PLANTILLA + elemento.id),
      )
      .sort((a, b) => String(b.actualizado).localeCompare(String(a.actualizado)));
  } catch {
    return [];
  }
}

/**
 * Guarda o actualiza una plantilla en la biblioteca.
 * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} mapa
 */
export function guardarPlantilla(mapa) {
  const almacen = obtenerAlmacen();
  const documento = prepararParaExportar(mapa);

  try {
    almacen.setItem(PREFIJO_PLANTILLA + documento.id, serializarParaGuardar(documento));
  } catch {
    throw new Error(
      'No hay espacio suficiente para guardar la plantilla. Reduce el tamaño del fondo o elimina plantillas antiguas.',
    );
  }

  const resumen = {
    id: documento.id,
    nombre: documento.nombre,
    ancho: documento.ancho,
    alto: documento.alto,
    actualizado: documento.actualizado,
  };

  const lista = listarPlantillas().filter((elemento) => elemento.id !== documento.id);
  lista.unshift(resumen);

  try {
    almacen.setItem(CLAVE_PLANTILLAS, JSON.stringify(lista));
  } catch {
    almacen.removeItem(PREFIJO_PLANTILLA + documento.id);
    throw new Error('No hay espacio suficiente para actualizar la biblioteca de plantillas.');
  }
}

/**
 * @param {string} id
 * @returns {import('../dominio/modelo/mapa.js').DocumentoMapa|null}
 */
export function cargarPlantilla(id) {
  const almacen = obtenerAlmacen();
  const texto = almacen.getItem(PREFIJO_PLANTILLA + id);

  if (!texto) {
    return null;
  }

  try {
    return leerEnvoltorio(texto);
  } catch (error) {
    console.warn('La plantilla guardada no se pudo recuperar:', error);
    return null;
  }
}

/**
 * @param {string} id
 */
export function eliminarPlantilla(id) {
  const almacen = obtenerAlmacen();
  almacen.removeItem(PREFIJO_PLANTILLA + id);
  const lista = listarPlantillas().filter((elemento) => elemento.id !== id);
  almacen.setItem(CLAVE_PLANTILLAS, JSON.stringify(lista));
}

/**
 * Carga las preferencias de vista del modo juego.
 * Si no existen o están corruptas, devuelve las preferencias por defecto.
 * @returns {import('../dominio/reglas/preferenciasVista.js').PreferenciasVista}
 */
export function cargarPreferenciasVista() {
  const almacen = obtenerAlmacen();
  const texto = almacen.getItem(CLAVE_PREFERENCIAS_VISTA);

  if (!texto) {
    return crearPreferenciasVistaIniciales();
  }

  try {
    const datos = JSON.parse(texto);

    if (!datos || typeof datos !== 'object' || Array.isArray(datos)) {
      throw new Error('El formato guardado no es válido.');
    }

    return normalizarPreferenciasVista(datos);
  } catch (error) {
    console.warn('Las preferencias de vista no se pudieron recuperar:', error);
    almacen.removeItem(CLAVE_PREFERENCIAS_VISTA);
    return crearPreferenciasVistaIniciales();
  }
}

/**
 * Guarda las preferencias de vista del modo juego en su propia clave local.
 * @param {import('../dominio/reglas/preferenciasVista.js').PreferenciasVista} preferencias
 * @returns {import('../dominio/reglas/preferenciasVista.js').PreferenciasVista}
 */
export function guardarPreferenciasVista(preferencias) {
  const almacen = obtenerAlmacen();
  const normalizadas = normalizarPreferenciasVista(preferencias);

  try {
    almacen.setItem(CLAVE_PREFERENCIAS_VISTA, JSON.stringify(normalizadas));
  } catch {
    throw new Error('No se pudieron guardar los ajustes de vista en este navegador.');
  }

  return normalizadas;
}

