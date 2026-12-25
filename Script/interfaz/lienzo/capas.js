/**
 * Funciones de dibujo por capas sobre un contexto 2D ya transformado.
 * No conocen el DOM, solo el contexto y el documento.
 */

import {
  TAMANO_CELDA_BASE,
} from '../../dominio/constantes/limites.js';
import { COLORES_CUADRANTE, obtenerTerreno } from '../../dominio/constantes/terrenos.js';
import {
  obtenerDireccionCiguena,
  obtenerTipoCiguena,
  TIPO_CIGUENA_POR_DEFECTO,
} from '../../dominio/constantes/tiposCiguena.js';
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
 * @param {{visible?:boolean|null, opacidad?:number|null}|null} [vista] Overrides de vista; null usa los valores de la plantilla.
 */
export function dibujarFondo(ctx, mapa, imagen, vista = null) {
  const fondo = mapa.fondo;
  const visible = vista?.visible ?? fondo.visible;
  const opacidad = vista?.opacidad ?? fondo.opacidad;

  if (!visible || !fondo.imagen || !imagen || opacidad <= 0) {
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
  ctx.globalAlpha = opacidad;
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
 * @param {Record<string,string>|null} [coloresTerreno] Overrides de color por id de terreno; null usa el catálogo.
 */
export function dibujarTerrenos(ctx, mapa, coloresTerreno = null) {
  for (let y = 0; y < mapa.alto; y += 1) {
    for (let x = 0; x < mapa.ancho; x += 1) {
      const idTerreno = mapa.terrenos[y * mapa.ancho + x];
      const terreno = obtenerTerreno(idTerreno);
      ctx.fillStyle = coloresTerreno?.[idTerreno] ?? terreno?.color ?? '#dfe4dd';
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
 * Color de ficha de un tipo de cigüeña; si el tipo no existe en el catálogo
 * se usa el color del tipo por defecto.
 * @param {unknown} tipo
 * @returns {string}
 */
function colorTipoCiguena(tipo) {
  return (
    obtenerTipoCiguena(tipo)?.color ??
    obtenerTipoCiguena(TIPO_CIGUENA_POR_DEFECTO)?.color ??
    '#b9412f'
  );
}

/**
 * Comprueba si unos datos de imagen están listos para dibujarse.
 * @param {{imagen?:HTMLImageElement, recorte?:{x:number, y:number, ancho:number, alto:number}}|null|undefined} datos
 * @returns {boolean}
 */
function imagenLista(datos) {
  return Boolean(
    datos?.imagen &&
      datos.imagen.complete !== false &&
      datos.imagen.naturalWidth > 0 &&
      datos.recorte?.ancho > 0 &&
      datos.recorte?.alto > 0,
  );
}

/**
 * Dibuja una imagen recortada de márgenes transparentes, centrada y escalada
 * sin deformar hasta llenar la celda por su lado mayor, rotada opcionalmente
 * alrededor de su centro.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} centroX
 * @param {number} centroY
 * @param {{imagen:HTMLImageElement, recorte:{x:number, y:number, ancho:number, alto:number}}} datos
 * @param {number} [angulo] Grados; 0 = norte, sentido horario.
 */
function dibujarImagenEnCelda(ctx, centroX, centroY, datos, angulo = 0) {
  const { imagen, recorte } = datos;
  const escala = Math.min(CELDA / recorte.ancho, CELDA / recorte.alto);
  const ancho = recorte.ancho * escala;
  const alto = recorte.alto * escala;

  ctx.save();
  ctx.translate(centroX, centroY);
  if (angulo !== 0) {
    ctx.rotate((angulo * Math.PI) / 180);
  }
  ctx.drawImage(
    imagen,
    recorte.x,
    recorte.y,
    recorte.ancho,
    recorte.alto,
    -ancho / 2,
    -alto / 2,
    ancho,
    alto,
  );
  ctx.restore();
}

/**
 * Dibuja una cigüeña con el respaldo de ficha circular del color de su tipo
 * (sin número) cuando no hay imagen disponible para su tipo.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} centroX
 * @param {number} centroY
 * @param {string} color
 * @param {number} escala
 */
function dibujarFichaCiguena(ctx, centroX, centroY, color, escala) {
  const radio = CELDA * 0.36;

  ctx.save();
  ctx.beginPath();
  ctx.arc(centroX, centroY + 1, radio, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(centroX, centroY, radio, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, 2.2 / escala);
  ctx.strokeStyle = '#f7ecd4';
  ctx.stroke();
  ctx.restore();
}

/**
 * Dibuja la previsualización del próximo movimiento de cada cigüeña:
 * oscurece con el color de su tipo, en transparencia, cada casilla de su
 * camino (sin el origen) y marca más el destino. A zoom muy bajo dibuja solo
 * un punto en el destino.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<import('../../dominio/modelo/partida.js').Ciguena>} ciguenas
 * @param {number} escala
 */
export function dibujarCaminosCiguenas(ctx, ciguenas, escala) {
  if (!Array.isArray(ciguenas) || ciguenas.length === 0) {
    return;
  }

  const casillaPantalla = CELDA * escala;
  const conCamino = ciguenas.filter(
    (ciguena) => Array.isArray(ciguena.camino) && ciguena.camino.length > 0,
  );

  if (conCamino.length === 0) {
    return;
  }

  if (casillaPantalla < 13) {
    ctx.save();

    for (const ciguena of conCamino) {
      const color = colorTipoCiguena(ciguena.tipo);
      const destino = ciguena.camino[ciguena.camino.length - 1];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(destino.x * CELDA + CELDA / 2, destino.y * CELDA + CELDA / 2, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  ctx.save();

  for (const ciguena of conCamino) {
    const color = colorTipoCiguena(ciguena.tipo);
    const ultimo = ciguena.camino.length - 1;

    for (let indice = 0; indice < ciguena.camino.length; indice += 1) {
      const paso = ciguena.camino[indice];
      const esDestino = indice === ultimo;
      const margen = esDestino ? 1 : 2.5;

      ctx.fillStyle = conAlfa(color, esDestino ? 0.46 : 0.24);
      ctx.fillRect(
        paso.x * CELDA + margen,
        paso.y * CELDA + margen,
        CELDA - margen * 2,
        CELDA - margen * 2,
      );

      if (esDestino) {
        ctx.strokeStyle = conAlfa(color, 0.85);
        ctx.lineWidth = Math.max(1.2, 2 / escala);
        ctx.strokeRect(
          paso.x * CELDA + margen,
          paso.y * CELDA + margen,
          CELDA - margen * 2,
          CELDA - margen * 2,
        );
      }
    }
  }

  ctx.restore();
}

/**
 * Dibuja las cigüeñas colocadas en el mapa con la imagen de su tipo, rotada
 * hacia su dirección y recortada para ocupar la celda sin deformarse. Si un
 * tipo no tiene imagen cargada, dibuja una ficha circular de su color.
 * El número de la cigüeña solo se muestra en la lista del panel.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<import('../../dominio/modelo/partida.js').Ciguena>} ciguenas
 * @param {number} escala
 * @param {Record<string, {imagen:HTMLImageElement, recorte:{x:number, y:number, ancho:number, alto:number}}>} [imagenes]
 */
export function dibujarCiguenas(ctx, ciguenas, escala, imagenes = {}) {
  if (!Array.isArray(ciguenas) || ciguenas.length === 0) {
    return;
  }

  const casillaPantalla = CELDA * escala;

  // A zoom muy bajo solo se dibuja un punto del color del tipo para localizarlas.
  if (casillaPantalla < 13) {
    ctx.save();

    for (const ciguena of ciguenas) {
      ctx.fillStyle = colorTipoCiguena(ciguena.tipo);
      ctx.beginPath();
      ctx.arc(ciguena.x * CELDA + CELDA / 2, ciguena.y * CELDA + CELDA / 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  ctx.save();

  for (const ciguena of ciguenas) {
    const centroX = ciguena.x * CELDA + CELDA / 2;
    const centroY = ciguena.y * CELDA + CELDA / 2;
    const tipo = obtenerTipoCiguena(ciguena.tipo) ?? obtenerTipoCiguena(TIPO_CIGUENA_POR_DEFECTO);
    const datos = tipo ? imagenes?.[tipo.id] : null;

    if (imagenLista(datos)) {
      const direccion = obtenerDireccionCiguena(ciguena.direccion);
      dibujarImagenEnCelda(ctx, centroX, centroY, datos, direccion?.angulo ?? 0);
    } else {
      dibujarFichaCiguena(ctx, centroX, centroY, colorTipoCiguena(ciguena.tipo), escala);
    }
  }

  ctx.restore();
}

/**
 * Dibuja las ranas de los jugadores sobre sus nenúfares como fichas circulares
 * turquesa con el número de jugador (1-based). A zoom muy bajo dibuja solo un
 * punto para localizarlas.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<import('../../dominio/modelo/partida.js').Rana>} ranas
 * @param {number} escala
 */
export function dibujarRanas(ctx, ranas, escala) {
  if (!Array.isArray(ranas) || ranas.length === 0) {
    return;
  }

  const casillaPantalla = CELDA * escala;

  if (casillaPantalla < 13) {
    ctx.save();
    ctx.fillStyle = '#16a085';

    for (const rana of ranas) {
      ctx.beginPath();
      ctx.arc(rana.x * CELDA + CELDA / 2, rana.y * CELDA + CELDA / 2, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  const radio = CELDA * 0.36;
  const fuente = Math.max(8, Math.min(CELDA * 0.44, 16 / escala));

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${fuente}px "Segoe UI", system-ui, sans-serif`;

  for (const rana of ranas) {
    const centroX = rana.x * CELDA + CELDA / 2;
    const centroY = rana.y * CELDA + CELDA / 2;

    ctx.beginPath();
    ctx.arc(centroX, centroY + 1, radio, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centroX, centroY, radio, 0, Math.PI * 2);
    ctx.fillStyle = '#16a085';
    ctx.fill();
    ctx.lineWidth = Math.max(1.2, 2.2 / escala);
    ctx.strokeStyle = '#f7ecd4';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(rana.jugador), centroX, centroY + 0.5 / escala);
  }

  ctx.restore();
}

/**
 * Dibuja el resaltado de la rana a la que le toca mover (aro discontinuo
 * turquesa claro) o de la rana seleccionada para moverla (aro sólido con
 * fondo turquesa).
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../../dominio/modelo/partida.js').Rana} rana
 * @param {number} escala
 * @param {boolean} [seleccionada]
 */
export function dibujarResaltadoRana(ctx, rana, escala, seleccionada = false) {
  if (!rana) {
    return;
  }

  const centroX = rana.x * CELDA + CELDA / 2;
  const centroY = rana.y * CELDA + CELDA / 2;

  ctx.save();

  if (seleccionada) {
    ctx.beginPath();
    ctx.arc(centroX, centroY, CELDA * 0.48, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(22, 160, 133, 0.28)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centroX, centroY, CELDA * 0.48, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(8, 34, 28, 0.9)';
    ctx.lineWidth = 4 / escala;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centroX, centroY, CELDA * 0.48, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2 / escala;
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(centroX, centroY, CELDA * 0.45, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(8, 34, 28, 0.85)';
    ctx.lineWidth = 3.4 / escala;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centroX, centroY, CELDA * 0.45, 0, Math.PI * 2);
    ctx.strokeStyle = '#8ff5e0';
    ctx.lineWidth = 1.8 / escala;
    ctx.setLineDash([4.5 / escala, 3.5 / escala]);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Dibuja una vegetación con el respaldo de ficha circular verde sin número
 * cuando no hay imagen disponible.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} centroX
 * @param {number} centroY
 * @param {number} escala
 */
function dibujarFichaVegetacion(ctx, centroX, centroY, escala) {
  const radio = CELDA * 0.36;

  ctx.save();

  ctx.beginPath();
  ctx.arc(centroX, centroY + 1, radio, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(centroX, centroY, radio, 0, Math.PI * 2);
  ctx.fillStyle = '#3f8f4a';
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, 2.2 / escala);
  ctx.strokeStyle = '#f7ecd4';
  ctx.stroke();

  ctx.restore();
}

/**
 * Dibuja las vegetaciones colocadas en el mapa con su imagen, recortada de
 * márgenes transparentes, centrada en la celda y escalada sin deformar hasta
 * llenarla por su lado mayor (sin rotación). Mientras no hay imagen disponible
 * dibuja una ficha circular verde sin número.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<import('../../dominio/modelo/partida.js').Vegetacion>} vegetaciones
 * @param {number} escala
 * @param {{imagen:HTMLImageElement, recorte:{x:number, y:number, ancho:number, alto:number}}|null} [imagen]
 */
export function dibujarVegetaciones(ctx, vegetaciones, escala, imagen = null) {
  if (!Array.isArray(vegetaciones) || vegetaciones.length === 0) {
    return;
  }

  const casillaPantalla = CELDA * escala;

  // A zoom muy bajo solo se dibuja un punto para localizar las vegetaciones.
  if (casillaPantalla < 13) {
    ctx.save();
    ctx.fillStyle = '#3f8f4a';

    for (const vegetacion of vegetaciones) {
      ctx.beginPath();
      ctx.arc(
        vegetacion.x * CELDA + CELDA / 2,
        vegetacion.y * CELDA + CELDA / 2,
        2.6,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  const lista = imagenLista(imagen);

  ctx.save();

  for (const vegetacion of vegetaciones) {
    const centroX = vegetacion.x * CELDA + CELDA / 2;
    const centroY = vegetacion.y * CELDA + CELDA / 2;

    if (lista) {
      dibujarImagenEnCelda(ctx, centroX, centroY, imagen);
    } else {
      dibujarFichaVegetacion(ctx, centroX, centroY, escala);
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
