/**
 * Geometría pura compartida por dominio, estado e interfaz.
 * Todas las coordenadas de casilla son enteras: (x, y).
 */

/**
 * Limita un número a un intervalo.
 * @param {number} valor
 * @param {number} minimo
 * @param {number} maximo
 * @returns {number}
 */
export function limitar(valor, minimo, maximo) {
  return Math.min(maximo, Math.max(minimo, valor));
}

/**
 * Comprueba si una casilla está dentro de una cuadrícula.
 * @param {number} x
 * @param {number} y
 * @param {number} ancho
 * @param {number} alto
 * @returns {boolean}
 */
export function casillaDentroDe(x, y, ancho, alto) {
  return Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < ancho && y < alto;
}

/**
 * Normaliza un rectángulo definido por dos esquinas para que tenga
 * coordenadas enteras y dimensiones positivas.
 * @param {{x:number, y:number, ancho:number, alto:number}} rectangulo
 * @returns {{x:number, y:number, ancho:number, alto:number}}
 */
export function normalizarRectangulo(rectangulo) {
  const x1 = Math.floor(Math.min(rectangulo.x, rectangulo.x + rectangulo.ancho));
  const y1 = Math.floor(Math.min(rectangulo.y, rectangulo.y + rectangulo.alto));
  const x2 = Math.ceil(Math.max(rectangulo.x, rectangulo.x + rectangulo.ancho));
  const y2 = Math.ceil(Math.max(rectangulo.y, rectangulo.y + rectangulo.alto));

  return {
    x: x1,
    y: y1,
    ancho: Math.max(0, x2 - x1),
    alto: Math.max(0, y2 - y1),
  };
}

/**
 * Construye el rectángulo inclusivo que une dos casillas.
 * @param {{x:number, y:number}} a
 * @param {{x:number, y:number}} b
 * @returns {{x:number, y:number, ancho:number, alto:number}}
 */
export function rectanguloEntreCasillas(a, b) {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    ancho: Math.abs(a.x - b.x) + 1,
    alto: Math.abs(a.y - b.y) + 1,
  };
}

/**
 * Comprueba si dos rectángulos se solapan.
 * @param {{x:number, y:number, ancho:number, alto:number}} a
 * @param {{x:number, y:number, ancho:number, alto:number}} b
 * @returns {boolean}
 */
export function rectangulosSolapados(a, b) {
  return (
    a.x < b.x + b.ancho &&
    a.x + a.ancho > b.x &&
    a.y < b.y + b.alto &&
    a.y + a.alto > b.y
  );
}

/**
 * Devuelve todas las casillas de un rectángulo, recorriendo filas.
 * @param {{x:number, y:number, ancho:number, alto:number}} rectangulo
 * @returns {Array<{x:number, y:number}>}
 */
export function celdasDeRectangulo(rectangulo) {
  const normalizado = normalizarRectangulo(rectangulo);
  const celdas = [];

  for (let y = normalizado.y; y < normalizado.y + normalizado.alto; y += 1) {
    for (let x = normalizado.x; x < normalizado.x + normalizado.ancho; x += 1) {
      celdas.push({ x, y });
    }
  }

  return celdas;
}

/**
 * Genera las casillas de una línea recta entre dos puntos usando Bresenham.
 * Resulta útil para no dejar huecos al pintar arrastrando el ratón.
 * @param {number} x0
 * @param {number} y0
 * @param {number} x1
 * @param {number} y1
 * @returns {Array<{x:number, y:number}>}
 */
export function celdasDeLinea(x0, y0, x1, y1) {
  const celdas = [];
  let x = Math.trunc(x0);
  let y = Math.trunc(y0);
  const destinoX = Math.trunc(x1);
  const destinoY = Math.trunc(y1);
  const dx = Math.abs(destinoX - x);
  const dy = -Math.abs(destinoY - y);
  const pasoX = x < destinoX ? 1 : -1;
  const pasoY = y < destinoY ? 1 : -1;
  let error = dx + dy;

  while (true) {
    celdas.push({ x, y });

    if (x === destinoX && y === destinoY) {
      break;
    }

    const errorDoble = error * 2;

    if (errorDoble >= dy) {
      error += dy;
      x += pasoX;
    }

    if (errorDoble <= dx) {
      error += dx;
      y += pasoY;
    }
  }

  return celdas;
}
