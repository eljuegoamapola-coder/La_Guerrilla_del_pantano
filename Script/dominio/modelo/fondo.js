/**
 * Modelo de la capa de calco (imagen de fondo).
 * Las posiciones se expresan en unidades de casilla para que el fondo
 * mantenga su sitio al cambiar el zoom.
 */

const OPACIDAD_PREDETERMINADA = 0.5;

/**
 * @typedef {Object} Fondo
 * @property {boolean} visible
 * @property {number} opacidad  Valor entre 0 y 1.
 * @property {number} x         Posición horizontal en casillas.
 * @property {number} y         Posición vertical en casillas.
 * @property {number} anchoCeldas Ancho de la imagen en casillas.
 * @property {string|null} imagen Data URL de la imagen o null.
 * @property {string} nombre    Nombre original del archivo.
 * @property {number} anchoOriginal  Ancho en píxeles de la imagen cargada.
 * @property {number} altoOriginal   Alto en píxeles de la imagen cargada.
 */

/**
 * @returns {Fondo}
 */
export function crearFondoPredeterminado() {
  return {
    visible: false,
    opacidad: OPACIDAD_PREDETERMINADA,
    x: 0,
    y: 0,
    anchoCeldas: 16,
    imagen: null,
    nombre: '',
    anchoOriginal: 0,
    altoOriginal: 0,
  };
}

/**
 * Normaliza los datos de fondo procedentes de una plantilla o de la interfaz.
 * @param {Partial<Fondo>|undefined|null} fondo
 * @param {number} anchoMapa
 * @returns {Fondo}
 */
export function normalizarFondo(fondo, anchoMapa) {
  const base = crearFondoPredeterminado();

  if (!fondo || typeof fondo !== 'object') {
    return { ...base, anchoCeldas: anchoMapa };
  }

  const opacidad = Number(fondo.opacidad);
  const x = Number(fondo.x);
  const y = Number(fondo.y);
  const anchoCeldas = Number(fondo.anchoCeldas);
  const anchoOriginal = Number(fondo.anchoOriginal);
  const altoOriginal = Number(fondo.altoOriginal);

  return {
    visible: Boolean(fondo.visible),
    opacidad: Number.isFinite(opacidad) ? Math.min(1, Math.max(0, opacidad)) : base.opacidad,
    x: Number.isFinite(x) ? x : 0,
    y: Number.isFinite(y) ? y : 0,
    anchoCeldas:
      Number.isFinite(anchoCeldas) && anchoCeldas > 0
        ? Math.min(400, Math.max(1, anchoCeldas))
        : Math.max(1, anchoMapa),
    imagen: typeof fondo.imagen === 'string' && fondo.imagen.length > 0 ? fondo.imagen : null,
    nombre: typeof fondo.nombre === 'string' ? fondo.nombre : '',
    anchoOriginal:
      Number.isFinite(anchoOriginal) && anchoOriginal > 0 ? Math.round(anchoOriginal) : 0,
    altoOriginal:
      Number.isFinite(altoOriginal) && altoOriginal > 0 ? Math.round(altoOriginal) : 0,
  };
}

/**
 * Calcula la colocación inicial de una imagen para que quepa centrada en el mapa.
 * @param {number} anchoMapa
 * @param {number} altoMapa
 * @param {number} anchoImagen
 * @param {number} altoImagen
 * @returns {{x:number, y:number, anchoCeldas:number}}
 */
export function calcularColocacionInicial(anchoMapa, altoMapa, anchoImagen, altoImagen) {
  if (!anchoImagen || !altoImagen) {
    return { x: 0, y: 0, anchoCeldas: anchoMapa };
  }

  const escalaAncho = anchoMapa / anchoImagen;
  const escalaAlto = altoMapa / altoImagen;
  const escala = Math.min(escalaAncho, escalaAlto);
  const anchoCeldas = anchoImagen * escala;
  const altoCeldas = altoImagen * escala;

  return {
    x: (anchoMapa - anchoCeldas) / 2,
    y: (altoMapa - altoCeldas) / 2,
    anchoCeldas,
  };
}
