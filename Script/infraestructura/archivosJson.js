/**
 * Entrada y salida de archivos JSON.
 */

import { deserializarDocumento, serializarDocumento } from '../dominio/servicios/serializacion.js';
import { nombreArchivoSeguro } from '../utilidades/formato.js';
import { descargarArchivo } from './descargas.js';

/**
 * Lee un archivo de texto del selector de archivos.
 * @param {File} archivo
 * @returns {Promise<string>}
 */
export async function leerArchivoTexto(archivo) {
  if (!(archivo instanceof File)) {
    throw new Error('No se ha seleccionado ningún archivo.');
  }

  return archivo.text();
}

/**
 * Importa un archivo JSON como documento de mapa.
 * @param {File} archivo
 * @returns {Promise<import('../dominio/modelo/mapa.js').DocumentoMapa>}
 */
export async function importarDocumentoDesdeArchivo(archivo) {
  const texto = await leerArchivoTexto(archivo);
  return deserializarDocumento(texto);
}

/**
 * Exporta el documento como archivo .json.
 * @param {import('../dominio/modelo/mapa.js').DocumentoMapa} mapa
 */
export function exportarDocumentoComoArchivo(mapa) {
  const nombre = `${nombreArchivoSeguro(mapa.nombre, 'mapa')}.json`;
  descargarArchivo(nombre, serializarDocumento(mapa));
  return nombre;
}

/**
 * Carga un JSON desde una URL del propio proyecto.
 * @param {string} url
 * @returns {Promise<import('../dominio/modelo/mapa.js').DocumentoMapa>}
 */
export async function cargarDocumentoDesdeUrl(url) {
  const respuesta = await fetch(url, { cache: 'no-cache' });

  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar la plantilla (${respuesta.status}).`);
  }

  return deserializarDocumento(await respuesta.text());
}
