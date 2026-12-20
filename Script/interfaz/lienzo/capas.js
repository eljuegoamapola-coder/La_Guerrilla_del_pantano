/**
 * Funciones de dibujo por capas sobre un contexto 2D ya transformado.
 * No conocen el DOM, solo el contexto y el documento.
 */

import {
  TAMANO_CELDA_BASE,
} from '../../dominio/constantes/limites.js';
import { COLORES_CUADRANTE, obtenerTerreno } from '../../dominio/constantes/terrenos.js';
import { crearIndiceCuadrantes } from '../../dominio/reglas/cuadrantes.js';

const CELDA = TAMANO_CELDA_BASE;

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} hex
 * @param {number} alfa
 * @returns {string}
 */
function conAlfa(hex, alfa) {
  const limpio = hex.replace('#', '');
  const completo =
    limpio.length === 3
      ? limpio
          .split('')
          .map((caracter) => caracter + caracter)
          .join('')
      : limpio;

  if (!/^[0-9a-fA-F]{6}$/.test(completo)) {
    return `rgba(0, 0, 0, ${alfa})`;
  }

  const numero = Number.parseInt(completo, 16);
  const r = (numero >> 16) & 255;
  const g = (numero >> 8) & 255;
  const b = numero & 255;
  return `rgba(${r}, ${g}, ${b}, ${alfa})`;
}

/**
 * Elige texto blanco o negro según el color de fondo.
 * @param {string} hex
 * @returns {string}
 */
function colorTextoContraste(hex) {
  const limpio = hex.replace('#', '');
  const completo =
    limpio.length === 3
      ? limpio
          .split('')
          .map((caracter) => caracter + caracter)
          .join('')
      : limpio;

  if (!/^[0-9a-fA-F]{6}$/.test(completo)) {
    return '#ffffff';
  }

  const numero = Number.parseInt(completo, 16);
  const r = (numero >> 16) & 255;
  const g = (numero >> 8) & 255;
  const b = numero & 255;
  const luminancia = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminancia > 0.62 ? '#1c241d' : '#ffffff';
}

/**
 * Vuelve a poner el color de texto oscuro por defecto.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} escala
 */
function prepararTexto(ctx, escala) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${11 / escala}px "Segoe UI", system-ui, sans-serif`;
}

/**
 * Dibuja la imagen de calco.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../../dominio/modelo/mapa.js').DocumentoMapa} mapa
 * @param {HTMLImageElement|null} imagen
 */
export function dibujarFondo(ctx, mapa, imagen) {
  const fondo = mapa.fondo;

  if (!fondo.visible || !fondo.imagen || !imagen || fondo.opacidad <= 0) {
    return;
  }

  const proporcion =
    fondo.anchoOriginal > 0 && fondo.altoOriginal > 0
      ? fondo.altoOriginal / fondo.anchoOriginal
      : imagen.naturalHeight / imagen.naturalWidth;
  const ancho = fondo.anchoCeldas * CELDA;
  const alto = ancho * proporcion;
  const x = fondo.x * CELDA;
  const y = fondo.y * CELDA;

  ctx.save();
  ctx.globalAlpha = fondo.opacidad;
  ctx.drawImage(imagen, x, y, ancho, alto);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.lineWidth = 1;
  ctx.setLineDash([6, 6]);
  ctx.strokeRect(x, y, ancho, alto);
  ctx.restore();
}

/**
 * Dibuja el terreno de todas las casillas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../../dominio/modelo/mapa.js').DocumentoMapa} mapa
 */
export function dibujarTerrenos(ctx, mapa) {
  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      const terreno = obtenerTerreno(mapa.terrenos[y * mapa.ancho + x]);
      ctx.fillStyle = terreno?.color ?? '#dfe4dd';
      ctx.fillRect(x * CELDA, y * CELDA, CELDA + 0.35, CELDA + 0.35);
    }
  }
}

/**
 * Dibuja la cuadrícula si el zoom permite distinguirla.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} ancho
 * @param {number} alto
 * @param {number} escala
 */
export function dibujarCuadricula(ctx, ancho, alto, escala) {
  const casillaPantalla = CELDA * escala;

  if (casillaPantalla < 7) {
    return;
  }

  const trazo = Math.max(0.55, 1 / escala);

  ctx.save();
  ctx.strokeStyle = casillaPantalla < 14 ? 'rgba(20, 35, 25, 0.12)' : 'rgba(20, 35, 25, 0.2)';
  ctx.lineWidth = trazo;
  ctx.beginPath();

  for (let x = 0; x <= ancho; x += 1) {
    ctx.moveTo(x * CELDA, 0);
    ctx.lineTo(x * CELDA, alto * CELDA);
  }

  for (let y = 0; y <= alto; y += 1) {
    ctx.moveTo(0, y * CELDA);
    ctx.lineTo(ancho * CELDA, y * CELDA);
  }

  ctx.stroke();
  ctx.restore();
}

/**
 * Dibuja la capa de cobertura de cuadrantes.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../../dominio/modelo/mapa.js').DocumentoMapa} mapa
 * @param {ReturnType<import('../../dominio/reglas/cuadrantes.js').calcularCobertura>} cobertura
 */
export function dibujarCobertura(ctx, mapa, cobertura) {
  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      const veces = cobertura.conteo[y * mapa.ancho + x];

      if (veces === 1) {
        continue;
      }

      if (veces === 0) {
        ctx.fillStyle = 'rgba(55, 68, 58, 0.22)';
        ctx.fillRect(x * CELDA, y * CELDA, CELDA, CELDA);
      } else {
        ctx.fillStyle = 'rgba(196, 52, 45, 0.55)';
        ctx.fillRect(x * CELDA, y * CELDA, CELDA, CELDA);
      }
    }
  }
}

/**
 * Dibuja los bordes de los cuadrantes y sus etiquetas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../../dominio/modelo/mapa.js').DocumentoMapa} mapa
 * @param {string|null} idSeleccionado
 * @param {number} escala
 */
export function dibujarCuadrantes(ctx, mapa, idSeleccionado, escala) {
  prepararTexto(ctx, escala);

  for (const cuadrante of mapa.cuadrantes) {
    const x = cuadrante.x * CELDA;
    const y = cuadrante.y * CELDA;
    const ancho = cuadrante.ancho * CELDA;
    const alto = cuadrante.alto * CELDA;
    const seleccionado = cuadrante.id === idSeleccionado;

    ctx.save();

    if (seleccionado) {
      ctx.strokeStyle = 'rgba(12, 20, 15, 0.88)';
      ctx.lineWidth = 7 / escala;
      ctx.strokeRect(x, y, ancho, alto);
    }

    ctx.strokeStyle = cuadrante.color;
    ctx.lineWidth = (seleccionado ? 4 : 2.6) / escala;
    ctx.strokeRect(x, y, ancho, alto);

    if (seleccionado) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 1.6 / escala;
      ctx.setLineDash([7 / escala, 4 / escala]);
      ctx.strokeRect(x, y, ancho, alto);
    }

    ctx.restore();

    const anchoPantalla = ancho * escala;
    const altoPantalla = alto * escala;

    if (anchoPantalla < 95 || altoPantalla < 52) {
      continue;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, ancho, alto);
    ctx.clip();

    const relleno = 'rgba(14, 24, 18, 0.78)';
    const margen = 5 / escala;
    const alturaEtiqueta = 18 / escala;
    const fuente = 11 / escala;
    const nombre = cuadrante.nombre;
    const etiquetaGrupo = cuadrante.numeroSpawn === null ? 'G—' : `G${cuadrante.numeroSpawn}`;

    ctx.font = `600 ${fuente}px "Segoe UI", system-ui, sans-serif`;
    const anchoGrupo = ctx.measureText(etiquetaGrupo).width + 12 / escala;
    const anchoDisponible = ancho - margen * 2 - anchoGrupo - 5 / escala;
    let nombreVisible = nombre;

    while (
      nombreVisible.length > 3 &&
      ctx.measureText(nombreVisible).width > Math.max(20 / escala, anchoDisponible)
    ) {
      nombreVisible = `${nombreVisible.slice(0, -2)}…`;
    }

    const anchoNombre = ctx.measureText(nombreVisible).width + 14 / escala;

    ctx.fillStyle = relleno;
    ctx.fillRect(x + margen, y + margen, anchoNombre, alturaEtiqueta);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      nombreVisible,
      x + margen + 7 / escala,
      y + margen + alturaEtiqueta / 2 + 0.5 / escala,
    );

    const xGrupo = x + margen + anchoNombre + 4 / escala;
    ctx.fillStyle = cuadrante.color;
    ctx.fillRect(xGrupo, y + margen, anchoGrupo, alturaEtiqueta);
    ctx.fillStyle = colorTextoContraste(cuadrante.color);
    ctx.textAlign = 'center';
    ctx.fillText(
      etiquetaGrupo,
      xGrupo + anchoGrupo / 2,
      y + margen + alturaEtiqueta / 2 + 0.5 / escala,
    );

    ctx.restore();
  }
}

/**
 * Dibuja los números de las casillas de spawn.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../../dominio/modelo/mapa.js').DocumentoMapa} mapa
 * @param {Int32Array} indiceCuadrantes
 * @param {number} escala
 */
export function dibujarSpawns(ctx, mapa, indiceCuadrantes, escala) {
  const casillaPantalla = CELDA * escala;

  // A zoom muy bajo solo se dibuja un punto para localizar los spawns.
  if (casillaPantalla < 13) {
    ctx.save();
    ctx.fillStyle = 'rgba(36, 32, 26, 0.7)';

    for (let y = 0; y < mapa.alto; y += 1) {
      for (let x = 0; x < mapa.ancho; x += 1) {
        if (mapa.casillasSpawn?.[y * mapa.ancho + x] !== true) {
          continue;
        }

        ctx.beginPath();
        ctx.arc(x * CELDA + CELDA / 2, y * CELDA + CELDA / 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    return;
  }

  const fuente = Math.min(CELDA * 0.46, 16 / escala);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fuente}px "Segoe UI", system-ui, sans-serif`;

  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      const indice = y * mapa.ancho + x;

      if (mapa.casillasSpawn?.[indice] !== true) {
        continue;
      }

      const posicionCuadrante = indiceCuadrantes[indice];
      const numeroCuadrante = posicionCuadrante >= 0 ? posicionCuadrante + 1 : null;
      const numeroCasilla = mapa.numerosCasillaSpawn?.[indice] ?? null;

      let etiqueta;
      let completa = false;

      if (numeroCuadrante === null) {
        etiqueta = '?';
      } else if (numeroCasilla === null) {
        etiqueta = `${numeroCuadrante}.?`;
      } else {
        etiqueta = `${numeroCuadrante}.${numeroCasilla}`;
        completa = true;
      }

      const centroX = x * CELDA + CELDA / 2;
      const centroY = y * CELDA + CELDA / 2 + 0.5 / escala;
      const anchoTexto = ctx.measureText(etiqueta).width;
      const anchoPlaca = anchoTexto + 6;
      const altoPlaca = fuente + 4;

      ctx.fillStyle = completa ? 'rgba(245, 240, 230, 0.92)' : 'rgba(255, 244, 240, 0.92)';
      const placaX = centroX - anchoPlaca / 2;
      const placaY = centroY - altoPlaca / 2;

      if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(placaX, placaY, anchoPlaca, altoPlaca, 3);
        ctx.fill();
      } else {
        ctx.fillRect(placaX, placaY, anchoPlaca, altoPlaca);
      }

      ctx.fillStyle = completa ? '#25231d' : '#9f312b';
      ctx.fillText(etiqueta, centroX, centroY);
    }
  }

  ctx.restore();
}

/**
 * Dibuja el resaltado de la casilla seleccionada con el cursor de selección.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number}} casilla
 * @param {number} escala
 */
export function dibujarCeldaSeleccionada(ctx, casilla, escala) {
  ctx.save();
  ctx.lineWidth = 2.5 / escala;
  ctx.strokeStyle = '#12251a';
  ctx.strokeRect(
    casilla.x * CELDA + 1.5,
    casilla.y * CELDA + 1.5,
    CELDA - 3,
    CELDA - 3,
  );
  ctx.lineWidth = 1.2 / escala;
  ctx.strokeStyle = '#f6f2e4';
  ctx.strokeRect(
    casilla.x * CELDA + 3.5,
    casilla.y * CELDA + 3.5,
    CELDA - 7,
    CELDA - 7,
  );
  ctx.restore();
}

/**
 * Dibuja el borde exterior del mapa.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} ancho
 * @param {number} alto
 * @param {number} escala
 */
export function dibujarBordeMapa(ctx, ancho, alto, escala) {
  ctx.save();
  ctx.strokeStyle = 'rgba(20, 32, 24, 0.65)';
  ctx.lineWidth = 2 / escala;
  ctx.strokeRect(0, 0, ancho * CELDA, alto * CELDA);
  ctx.restore();
}

/**
 * Dibuja el resaltado de la casilla bajo el cursor.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number}|null} celda
 * @param {number} escala
 */
export function dibujarCeldaHover(ctx, celda, escala) {
  if (!celda) {
    return;
  }

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(celda.x * CELDA, celda.y * CELDA, CELDA, CELDA);
  ctx.strokeStyle = 'rgba(12, 22, 16, 0.9)';
  ctx.lineWidth = 3.2 / escala;
  ctx.strokeRect(celda.x * CELDA, celda.y * CELDA, CELDA, CELDA);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 1.4 / escala;
  ctx.strokeRect(celda.x * CELDA, celda.y * CELDA, CELDA, CELDA);
  ctx.restore();
}

/**
 * Dibuja la previsualización de una herramienta.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{tipo:'terreno'|'cuadrante', rect:{x:number,y:number,ancho:number,alto:number}, color?:string, valido?:boolean}|null} previa
 * @param {number} escala
 */
export function dibujarPrevisualizacion(ctx, previa, escala) {
  if (!previa || previa.rect.ancho < 1 || previa.rect.alto < 1) {
    return;
  }

  const { rect } = previa;
  const color =
    previa.tipo === 'cuadrante'
      ? previa.valido === false
        ? '#c4342d'
        : previa.color ?? COLORES_CUADRANTE[0]
      : previa.color ?? '#ffffff';

  ctx.save();
  ctx.fillStyle = conAlfa(color, previa.tipo === 'cuadrante' ? 0.16 : 0.4);
  ctx.fillRect(rect.x * CELDA, rect.y * CELDA, rect.ancho * CELDA, rect.alto * CELDA);

  ctx.strokeStyle = conAlfa(color, 0.98);
  ctx.lineWidth = 2.5 / escala;
  ctx.setLineDash([7 / escala, 5 / escala]);
  ctx.strokeRect(rect.x * CELDA, rect.y * CELDA, rect.ancho * CELDA, rect.alto * CELDA);
  ctx.restore();

  if (rect.ancho * CELDA * escala > 58 && rect.alto * CELDA * escala > 32) {
    const texto = `${rect.ancho} × ${rect.alto}`;
    const fuente = 12 / escala;
    ctx.save();
    ctx.font = `700 ${fuente}px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const anchoTexto = ctx.measureText(texto).width;
    const xTexto = (rect.x + rect.ancho / 2) * CELDA;
    const yTexto = (rect.y + rect.alto / 2) * CELDA;
    ctx.fillStyle = 'rgba(15, 25, 18, 0.8)';
    ctx.fillRect(
      xTexto - anchoTexto / 2 - 6 / escala,
      yTexto - 10 / escala,
      anchoTexto + 12 / escala,
      20 / escala,
    );
    ctx.fillStyle = '#ffffff';
    ctx.fillText(texto, xTexto, yTexto);
    ctx.restore();
  }
}

export { conAlfa, colorTextoContraste };
