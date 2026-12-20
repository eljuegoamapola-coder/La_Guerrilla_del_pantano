/**
 * Descarga de archivos generados en el navegador.
 */

/**
 * Descarga un contenido de texto como archivo.
 * @param {string} nombreArchivo
 * @param {string} contenido
 * @param {string} tipoMime
 */
export function descargarArchivo(nombreArchivo, contenido, tipoMime = 'application/json') {
  const blob = new Blob([contenido], { type: `${tipoMime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.rel = 'noopener';
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
