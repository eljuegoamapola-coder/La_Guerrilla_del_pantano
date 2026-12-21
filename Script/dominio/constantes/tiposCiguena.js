/**
 * Catálogo central de tipos de cigüeña, direcciones y composición del mazo
 * de cartas.
 *
 * Cada cigüeña que aparece en la partida roba una carta del mazo (sin
 * reemplazo), así que el número de cartas de un tipo en `MAZO_CIGUENA` es
 * también el número máximo de cigüeñas de ese tipo que pueden aparecer.
 *
 * Las imágenes de tipo apuntan al norte; el renderizador las rota según la
 * dirección de la cigüeña y recorta sus márgenes transparentes al cargarlas.
 */

export const TIPOS_CIGUENA = Object.freeze([
  {
    id: 'reproductora',
    nombre: 'Reproductora',
    color: '#b9412f',
    imagen: './Recurso/imagenes/Ciguenas/Reproductora.png',
    descripcion: 'Cigüeña reproductora.',
  },
  {
    id: 'territorial',
    nombre: 'Territorial',
    color: '#2f6fa3',
    imagen: './Recurso/imagenes/Ciguenas/Territorial.png',
    descripcion: 'Cigüeña territorial.',
  },
  {
    id: 'hambrienta',
    nombre: 'Hambrienta',
    color: '#c98a12',
    imagen: './Recurso/imagenes/Ciguenas/Hambrienta.png',
    descripcion: 'Cigüeña hambrienta.',
  },
  {
    id: 'cazadora',
    nombre: 'Cazadora',
    color: '#7d4b9e',
    imagen: './Recurso/imagenes/Ciguenas/Cazadora.png',
    descripcion: 'Cigüeña cazadora.',
  },
  {
    id: 'merodeadora',
    nombre: 'Merodeadora',
    color: '#5f6f7d',
    imagen: './Recurso/imagenes/Ciguenas/Merodeadora.png',
    descripcion: 'Cigüeña merodeadora.',
  },
]);

/** Direcciones a las que puede mirar una cigüeña. `angulo` en grados, 0 = norte. */
export const DIRECCIONES_CIGUENA = Object.freeze([
  Object.freeze({ id: 'n', etiqueta: 'N', nombre: 'Norte', angulo: 0 }),
  Object.freeze({ id: 'e', etiqueta: 'E', nombre: 'Este', angulo: 90 }),
  Object.freeze({ id: 's', etiqueta: 'S', nombre: 'Sur', angulo: 180 }),
  Object.freeze({ id: 'o', etiqueta: 'O', nombre: 'Oeste', angulo: 270 }),
]);

/** @type {Record<string, (typeof DIRECCIONES_CIGUENA)[number]>} */
export const DIRECCIONES_CIGUENA_POR_ID = Object.freeze(
  Object.fromEntries(DIRECCIONES_CIGUENA.map((direccion) => [direccion.id, direccion])),
);

export const IDS_DIRECCION_CIGUENA = Object.freeze(
  DIRECCIONES_CIGUENA.map((direccion) => direccion.id),
);

export const DIRECCION_CIGUENA_POR_DEFECTO = 'n';

/** @type {Record<string, (typeof TIPOS_CIGUENA)[number]>} */
export const TIPOS_CIGUENA_POR_ID = Object.freeze(
  Object.fromEntries(TIPOS_CIGUENA.map((tipo) => [tipo.id, tipo])),
);

export const IDS_TIPO_CIGUENA = Object.freeze(TIPOS_CIGUENA.map((tipo) => tipo.id));

export const TIPO_CIGUENA_POR_DEFECTO = 'reproductora';

/**
 * Cartas de cada tipo en el mazo. La suma debe coincidir con el máximo de
 * cigüeñas de una partida (16).
 */
export const MAZO_CIGUENA = Object.freeze([
  Object.freeze({ tipo: 'reproductora', cantidad: 5 }),
  Object.freeze({ tipo: 'territorial', cantidad: 4 }),
  Object.freeze({ tipo: 'hambrienta', cantidad: 3 }),
  Object.freeze({ tipo: 'cazadora', cantidad: 2 }),
  Object.freeze({ tipo: 'merodeadora', cantidad: 2 }),
]);

export const TAMANO_MAZO_CIGUENA = Object.freeze(
  MAZO_CIGUENA.reduce((total, entrada) => total + entrada.cantidad, 0),
);

/**
 * Obtiene la definición de un tipo de cigüeña.
 * @param {unknown} id
 * @returns {(typeof TIPOS_CIGUENA)[number] | undefined}
 */
export function obtenerTipoCiguena(id) {
  return typeof id === 'string' ? TIPOS_CIGUENA_POR_ID[id] : undefined;
}

/**
 * Comprueba si un identificador de tipo de cigüeña existe en el catálogo.
 * @param {unknown} id
 * @returns {boolean}
 */
export function esTipoCiguenaValido(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(TIPOS_CIGUENA_POR_ID, id);
}

/**
 * Obtiene la definición de una dirección de cigüeña.
 * @param {unknown} id
 * @returns {(typeof DIRECCIONES_CIGUENA)[number] | undefined}
 */
export function obtenerDireccionCiguena(id) {
  return typeof id === 'string' ? DIRECCIONES_CIGUENA_POR_ID[id] : undefined;
}

/**
 * Comprueba si un identificador de dirección existe en el catálogo.
 * @param {unknown} id
 * @returns {boolean}
 */
export function esDireccionCiguenaValida(id) {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(DIRECCIONES_CIGUENA_POR_ID, id);
}
