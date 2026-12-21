/**
 * Generador de números aleatorios inyectable.
 * Permite que las reglas del juego usen Math.random en producción y una
 * secuencia reproducible en las pruebas sin dependencias externas.
 */

/**
 * Crea un generador pseudoaleatorio determinista a partir de una semilla.
 * Devuelve valores en el intervalo [0, 1).
 * @param {number} [semilla]
 * @returns {()=>number}
 */
export function crearAleatorio(semilla = 1) {
  let estado = (Number(semilla) >>> 0) || 1;

  return function siguiente() {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
