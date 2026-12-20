/**
 * Carga y preparación de imágenes de fondo.
 * Las imágenes se reducen y convierten a data URL para que la plantilla sea portable.
 */

import { MAXIMO_LADO_IMAGEN } from '../dominio/constantes/limites.js';

const PESO_MAXIMO_ENTRADA = 25 * 1024 * 1024;
// Se guarda una copia en la sesión y otra en la biblioteca: dejamos margen
// para no agotar la cuota típica de localStorage (unos 5 MB).
const PESO_OBJETIVO_DATA_URL = 1.2 * 1024 * 1024;

/**
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
export function cargarImagen(src) {
  return new Promise((resolve, reject) => {
    const imagen = new Image();
    imagen.decoding = 'async';
    imagen.onload = () => resolve(imagen);
    imagen.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    imagen.src = src;
  });
}

/**
 * Calcula los bytes aproximados de un data URL.
 * @param {string} dataUrl
 * @returns {number}
 */
function pesoAproximado(dataUrl) {
  const coma = dataUrl.indexOf(',');
  const contenido = coma >= 0 ? dataUrl.slice(coma + 1) : dataUrl;
  return Math.floor((contenido.length * 3) / 4);
}

/**
 * Rasteriza una imagen en un canvas reduciéndola si es necesario.
 * @param {HTMLImageElement} imagen
 * @param {number} ladoMaximo
 * @param {number} calidad
 * @returns {{dataUrl:string, ancho:number, alto:number}}
 */
function rasterizar(imagen, ladoMaximo, calidad) {
  const factor = Math.min(1, ladoMaximo / Math.max(imagen.naturalWidth, imagen.naturalHeight));
  const ancho = Math.max(1, Math.round(imagen.naturalWidth * factor));
  const alto = Math.max(1, Math.round(imagen.naturalHeight * factor));
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const contexto = canvas.getContext('2d');

  if (!contexto) {
    throw new Error('El navegador no permite procesar la imagen.');
  }

  contexto.drawImage(imagen, 0, 0, ancho, alto);

  let dataUrl = canvas.toDataURL('image/webp', calidad);

  // Si el navegador no soporta WebP, se usa JPEG para mapas escaneados.
  if (dataUrl.startsWith('data:image/png') && pesoAproximado(dataUrl) > PESO_OBJETIVO_DATA_URL) {
    dataUrl = canvas.toDataURL('image/jpeg', calidad);
  }

  return { dataUrl, ancho, alto };
}

/**
 * Convierte una imagen cargada en data URL con un tamaño razonable.
 * @param {HTMLImageElement} imagen
 * @param {string} nombre
 */
function prepararImagen(imagen, nombre) {
  const intentos = [
    { lado: Math.min(MAXIMO_LADO_IMAGEN, 2400), calidad: 0.86 },
    { lado: Math.min(MAXIMO_LADO_IMAGEN, 1800), calidad: 0.82 },
    { lado: Math.min(MAXIMO_LADO_IMAGEN, 1400), calidad: 0.78 },
    { lado: Math.min(MAXIMO_LADO_IMAGEN, 1000), calidad: 0.74 },
  ];

  let resultado = null;

  for (const intento of intentos) {
    resultado = rasterizar(imagen, intento.lado, intento.calidad);

    if (pesoAproximado(resultado.dataUrl) <= PESO_OBJETIVO_DATA_URL) {
      break;
    }
  }

  if (!resultado?.dataUrl) {
    throw new Error('No se pudo preparar la imagen de fondo.');
  }

  return {
    imagen: resultado.dataUrl,
    nombre,
    anchoOriginal: resultado.ancho,
    altoOriginal: resultado.alto,
  };
}

/**
 * Procesa una imagen elegida por el usuario.
 * @param {File} archivo
 * @returns {Promise<{imagen:string, nombre:string, anchoOriginal:number, altoOriginal:number}>}
 */
export async function prepararImagenDesdeArchivo(archivo) {
  if (!(archivo instanceof File) || !archivo.type.startsWith('image/')) {
    throw new Error('El archivo seleccionado no es una imagen.');
  }

  if (archivo.size > PESO_MAXIMO_ENTRADA) {
    throw new Error('La imagen es demasiado grande. Usa una imagen de menos de 25 MB.');
  }

  const url = URL.createObjectURL(archivo);

  try {
    const imagen = await cargarImagen(url);
    return prepararImagen(imagen, archivo.name || 'imagen');
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Procesa una imagen que ya está en el proyecto.
 * @param {string} url
 * @param {string} nombre
 */
export async function prepararImagenDesdeUrl(url, nombre = 'imagen') {
  const imagen = await cargarImagen(url);
  return prepararImagen(imagen, nombre);
}
