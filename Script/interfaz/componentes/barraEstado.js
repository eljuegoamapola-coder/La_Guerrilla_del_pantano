/**
 * Barra inferior de estado.
 */

import { HERRAMIENTAS_POR_ID } from '../../dominio/constantes/limites.js';
import { formatearPorcentaje } from '../../utilidades/formato.js';
import { crear } from '../utilidadesDom.js';

/**
 * @param {HTMLElement} contenedor
 */
export function crearBarraEstado(contenedor) {
  const mapaInfo = crear('span', { clase: 'estado-item', texto: 'Sin mapa' });
  const celdaInfo = crear('span', { clase: 'estado-item', texto: 'Casilla —' });
  const puntoTerreno = crear('span', { clase: 'punto-terreno' });
  const terrenoInfo = crear('span', { clase: 'estado-item' }, puntoTerreno, crear('span', { texto: '—' }));
  const cuadranteInfo = crear('span', { clase: 'estado-item', texto: 'Cuadrante —' });
  const spawnInfo = crear('span', { clase: 'estado-item estado-item--spawn', texto: '' });
  spawnInfo.hidden = true;
  const herramientaInfo = crear('span', { clase: 'estado-item', texto: 'Pincel' });
  const guardadoInfo = crear('span', { clase: 'estado-item estado-guardado', texto: 'Guardado' });
  const zoomInfo = crear('span', { clase: 'estado-item', texto: '100 %' });

  const barra = crear(
    'footer',
    { clase: 'barra-estado' },
    crear('div', { clase: 'barra-estado__grupo' }, mapaInfo, celdaInfo, terrenoInfo, cuadranteInfo, spawnInfo),
    crear(
      'div',
      { clase: 'barra-estado__grupo barra-estado__grupo--derecha' },
      herramientaInfo,
      guardadoInfo,
      zoomInfo,
    ),
  );

  contenedor.append(barra);

  return {
    /**
     * @param {import('../../estado/almacen.js').EstadoAplicacion} estado
     */
    actualizar(estado) {
      const mapa = estado.mapa;
      mapaInfo.textContent = mapa
        ? `${mapa.nombre} · ${mapa.ancho} × ${mapa.alto}`
        : 'Sin mapa';

      herramientaInfo.textContent =
        HERRAMIENTAS_POR_ID[estado.herramienta]?.nombre ?? estado.herramienta;

      guardadoInfo.textContent =
        estado.guardado === 'pendiente' ? 'Cambios sin guardar' : 'Guardado';
      guardadoInfo.classList.toggle('estado-guardado--pendiente', estado.guardado === 'pendiente');

      if (!mapa) {
        celdaInfo.textContent = 'Casilla —';
        terrenoInfo.lastElementChild.textContent = '—';
        puntoTerreno.style.background = 'transparent';
        cuadranteInfo.textContent = 'Cuadrante —';
        spawnInfo.hidden = true;
      }
    },

    /**
     * @param {ReturnType<import('../../estado/selectores.js').obtenerInfoCasilla>|null} info
     */
    actualizarCelda(info) {
      if (!info) {
        celdaInfo.textContent = 'Casilla —';
        terrenoInfo.lastElementChild.textContent = '—';
        puntoTerreno.style.background = 'transparent';
        cuadranteInfo.textContent = 'Cuadrante —';
        spawnInfo.hidden = true;
        return;
      }

      celdaInfo.textContent = `Casilla (${info.x}, ${info.y})`;
      terrenoInfo.lastElementChild.textContent = info.terreno?.nombre ?? '—';
      puntoTerreno.style.background = info.terreno?.color ?? 'transparent';
      cuadranteInfo.textContent = info.cuadrante
        ? `Cuadrante: ${info.cuadrante.nombre}`
        : 'Sin cuadrante';

      if (info.esSpawn) {
        if (info.numeroCuadrante === null) {
          spawnInfo.textContent = 'Spawn sin cuadrante';
        } else {
          const casilla = info.numeroCasillaSpawn !== null ? String(info.numeroCasillaSpawn) : '—';
          const grupo = info.grupoSpawn !== null ? `G${info.grupoSpawn}` : 'G—';
          spawnInfo.textContent = `Spawn ${info.numeroCuadrante}.${casilla} · ${grupo}`;
        }

        spawnInfo.hidden = false;
      } else {
        spawnInfo.hidden = true;
      }
    },

    /**
     * @param {number} escala
     */
    actualizarZoom(escala) {
      zoomInfo.textContent = formatearPorcentaje(escala * 100);
    },
  };
}
