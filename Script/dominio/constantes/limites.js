/**
 * Límites y constantes compartidas del editor.
 */

export const DIMENSION_MINIMA = 1;
export const DIMENSION_MAXIMA = 100;
export const DIMENSION_INICIAL = 16;

/** Tamaño lógico de una casilla en píxeles antes de aplicar el zoom. */
export const TAMANO_CELDA_BASE = 32;

export const ZOOM_MINIMO = 0.03;
export const ZOOM_MAXIMO = 8;
export const ZOOM_PASO = 1.2;

export const MAXIMO_HISTORIAL = 100;

/** Límite de cuadrantes generados de una vez con la rejilla automática. */
export const MAXIMO_CUADRANTES_REJILLA = 400;

/** Límite de imagen de fondo antes de reducirla, en bytes. */
export const MAXIMO_PESO_IMAGEN = 4 * 1024 * 1024;
export const MAXIMO_LADO_IMAGEN = 2400;

/** Claves de almacenamiento local. */
export const CLAVE_SESION = 'guerrilla-pantano:sesion';
export const CLAVE_PLANTILLAS = 'guerrilla-pantano:plantillas';
export const CLAVE_PREFERENCIAS_VISTA = 'guerrilla-pantano:preferencias-vista';
export const ESQUEMA_ACTUAL = 3;

export const NOMBRE_APLICACION = 'La Guerrilla del pantano';

export const HERRAMIENTAS = Object.freeze([
  {
    id: 'pincel',
    nombre: 'Pincel',
    icono: '✎',
    atajo: 'B',
    descripcion: 'Pinta casillas arrastrando.',
  },
  {
    id: 'cubo',
    nombre: 'Relleno',
    icono: '▣',
    atajo: 'G',
    descripcion: 'Rellena una zona del mismo terreno.',
  },
  {
    id: 'rectangulo',
    nombre: 'Rectángulo',
    icono: '▭',
    atajo: 'R',
    descripcion: 'Pinta un rectángulo completo.',
  },
  {
    id: 'borrador',
    nombre: 'Borrador',
    icono: '⌫',
    atajo: 'E',
    descripcion: 'Quita el spawn o devuelve la casilla al terreno base.',
  },
  {
    id: 'cuentagotas',
    nombre: 'Cuentagotas',
    nombreCorto: 'Gotero',
    icono: '◉',
    atajo: 'I',
    descripcion: 'Selecciona el terreno de una casilla.',
  },
  {
    id: 'seleccion',
    nombre: 'Seleccionar',
    nombreCorto: 'Selección',
    icono: '⌖',
    atajo: 'S',
    descripcion: 'Haz clic en una casilla para verla y editarla en el panel derecho.',
  },
  {
    id: 'cuadrante',
    nombre: 'Cuadrante',
    icono: '⬚',
    atajo: 'C',
    descripcion: 'Dibuja un nuevo cuadrante arrastrando.',
  },
  {
    id: 'moverFondo',
    nombre: 'Mover fondo',
    nombreCorto: 'Fondo',
    icono: '✥',
    atajo: 'F',
    descripcion: 'Arrastra la imagen de calco.',
  },
]);

export const HERRAMIENTAS_POR_ID = Object.freeze(
  Object.fromEntries(HERRAMIENTAS.map((herramienta) => [herramienta.id, herramienta])),
);

export const HERRAMIENTA_POR_DEFECTO = 'pincel';
