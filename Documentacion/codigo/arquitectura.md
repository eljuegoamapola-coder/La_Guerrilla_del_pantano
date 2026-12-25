# Arquitectura

## Objetivo

El proyecto incluye una pantalla de inicio, el editor de plantillas y la primera fase del modo juego. Está diseñado para crecer desde el editor, las apariciones de cigüeñas, las ranas de los jugadores y la vegetación inicial hacia la gestión completa de turnos, movimientos y otros efectos sin reescribir el núcleo. La prioridad es separar **reglas del juego**, **estado de la aplicación**, **interfaz** y **acceso al navegador**.

## Capas

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Dominio | `Script/dominio/` | Modelo del mapa y de la partida, catálogo de terrenos, reglas puras, validación y serialización. Sin DOM. |
| Estado | `Script/estado/` | Almacén del editor con acciones e historial; almacén del modo juego en memoria; selectores derivados. |
| Interfaz | `Script/interfaz/` | Canvas compartido, cámara, puntero, navegación de solo lectura, componentes DOM, diálogos, notificaciones y atajos. |
| Infraestructura | `Script/infraestructura/` | `localStorage`, archivos JSON, descargas y preparación de imágenes. |
| Utilidades | `Script/utilidades/` | Geometría, generación de IDs, formato y aleatorio inyectable. Sin dependencias del proyecto. |
| Aplicación | `Script/app/` | Pantalla de inicio, arranque y composición de las piezas del editor y del modo juego. |
| Pruebas | `Script/pruebas/` | Pruebas de humo del dominio, del almacén, del modo juego y de las preferencias de vista con Node. No se cargan en el navegador. |

## Árbol de dependencias

```text
app
├── interfaz
│   ├── estado
│   ├── dominio
│   └── utilidades
├── estado
│   ├── dominio
│   └── utilidades
├── infraestructura
│   ├── dominio
│   └── utilidades
├── dominio
│   └── utilidades
└── utilidades
```

Prohibiciones:

- `dominio` no importa `interfaz`, `estado`, `infraestructura` ni APIs del navegador.
- `interfaz` no importa `infraestructura` directamente; recibe callbacks o acciones.
- `estado` no importa `interfaz`.
- Ninguna capa importa `app`.

## Pantalla de inicio

```text
index.html
→ Script/app/inicio.js
→ botones «Crear mapa» (#btn-crear-mapa) y «Jugar» (#btn-jugar)
```

- **Crear mapa** navega a `./main.html`.
- **Jugar** navega a `./juego.html`.
- Usa `Recurso/estilos/variables.css`, `base.css` e `inicio.css`.

## Arranque del editor

```text
main.html
→ Script/app/arranque.js
→ Script/app/composicion.js
```

`composicion.js`:

1. Crea el almacén con el estado inicial.
2. Inicializa el renderizador del canvas.
3. Recupera la sesión anterior de `localStorage`.
4. Crea acciones, componentes, puntero y atajos.
5. Se suscribe al almacén y actualiza canvas e interfaz.
6. Configura autoguardado, cierre de pestaña y estado vacío.

Los flujos de trabajo se separan del cableado:

- `app/autoguardado.js`: sesión automática y guardado al salir.
- `app/sincronizacionFondo.js`: carga de la imagen del documento en el canvas; también se usa en el modo juego.
- `app/sincronizacionImagenesCiguena.js`: carga al iniciar el modo juego las imágenes PNG de los tipos de cigüeña, calcula su recorte de márgenes transparentes con `calcularRecorteTransparente` (`infraestructura/imagenes.js`) y las entrega al renderizador con `establecerImagenesCiguena`; avisa de las que fallan para que usen la ficha de color de respaldo.
- `app/sincronizacionImagenesVegetacion.js`: carga al iniciar el modo juego la imagen única de la vegetación (`Recurso/imagenes/Mapa/vegetacion.png`), calcula su recorte de márgenes transparentes con `calcularRecorteTransparente` y la entrega al renderizador con `establecerImagenVegetacion`; si falla, avisa para que se mantenga la ficha verde de respaldo.
- `app/flujosMapa.js`: nuevo, abrir, guardar, exportar, importar y ejemplo.
- `app/flujosCuadrantes.js`: generación de rejilla y eliminación confirmada.
- `app/flujosFondo.js`: carga del tablero escaneado o de una imagen local.

## Arranque del modo juego

```text
juego.html
→ Script/app/arranqueJuego.js
→ Script/app/composicionJuego.js
```

`arranqueJuego.js` captura cualquier error de inicio y muestra un aviso con el texto «No se pudo iniciar el modo juego» y el detalle en pantalla.

`composicionJuego.js`:

1. Carga las preferencias de vista guardadas con `cargarPreferenciasVista()` y crea el almacén del modo juego con `crearAlmacenPartida({ ...crearEstadoPartidaInicial(), preferenciasVista })` y las notificaciones.
2. Inicializa el renderizador compartido sobre los canvas del juego. El estado que entrega al renderizador contiene el mapa en solo lectura, solo durante la fase de partida las listas de cigüeñas, ranas y vegetaciones, la rana del turno y la rana seleccionada para mover (estado efímero de interfaz, fuera de la partida), los colores de terreno y los overrides de visibilidad e intensidad del fondo.
3. Reutiliza `crearSincronizacionFondo`, crea `crearNavegacion` (rueda, arrastre, doble clic y aviso de clic sin arrastre sobre una casilla) y arranca las sincronizaciones de las imágenes de cigüeñas y de la vegetación.
4. Crea los componentes `selectorMapas`, `preparacionPartida`, `panelPartida` y `panelAjustesVista`, y conecta la importación de archivos, los botones de zoom y el botón **Ajustes**.
5. Permite elegir una plantilla de la biblioteca local, importar un JSON o cargar `./Recurso/plantillas/ejemplo-16x16.json`. Ninguna de estas acciones escribe en `localStorage` ni modifica la plantilla.
6. Al iniciar la partida llama a `crearPartida` y, al finalizar una oleada, a `finalizarOleada` (que solo acepta la llamada cuando la ronda de ranas está completa). Los clics sobre el mapa durante la partida pasan por `manejarClicCasilla`: seleccionan la rana del turno, mueven la rana seleccionada con `moverRana` (regla pura de dominio) y actualizan la partida en el almacén; `Esc` deselecciona. Los avisos de saturación, los errores de movimiento y las notificaciones de nuevas apariciones (cigüeñas, ranas y vegetación) se muestran como notificaciones.
7. Antes de abandonar una partida pide confirmación con `dialogoConfirmar`; volver desde la preparación no requiere confirmación.
8. El diálogo de ajustes de vista aplica los cambios en vivo en el almacén y los guarda en su clave local al cerrarse. No se abre ningún diálogo de edición ni se despachan acciones del editor.
9. Se suscribe al almacén para mostrar el paso activo (`#paso-mapa`, `#paso-preparacion`, `#paso-partida`), actualizar el panel cuando cambia la partida, cambiar el título del documento, repintar el mapa y encajar la vista al entrar en partida.

El renderizador admite `encajar()` cuando el contenedor aún está oculto o tiene tamaño cero: marca `encajarPendiente` y aplica el encaje en cuanto el `ResizeObserver` detecta un tamaño visible. Así la vista queda centrada al pasar de la preparación a la partida.

## Estado y documento

### Editor

El documento del mapa es inmutable. Cada operación devuelve un documento nuevo y comparte las partes no modificadas.

- El almacén (`Script/estado/almacen.js`) es el único punto que muta el estado global del editor.
- `actualizarMapa(transformador, { registrar })` aplica una función pura y crea una entrada de historial si el documento cambió.
- `actualizarEditor(cambios)` cambia herramienta, terreno, selección o capas sin tocar el historial.
- `deshacer()` y `rehacer()` intercambian documentos completos del historial.
- `reemplazarDocumento()` carga un mapa y limpia el historial.

El historial conserva referencias a documentos inmutables, no copias completas. Un trazo de pincel completo se registra como una sola acción.

### Modo juego

- `Script/estado/almacenPartida.js` mantiene el estado en memoria de la sesión de juego: fase visible (`mapa`, `preparacion` o `partida`), mapa elegido, número de jugadores, partida en curso y preferencias de vista.
- `actualizar(cambios)` reemplaza parcialmente el estado y notifica a los suscriptores. No hay historial.
- Las reglas de `Script/dominio/reglas/partida.js` son puras: `crearMazoCiguena(aleatorio)` construye y baraja las 16 cartas desde `MAZO_CIGUENA`; `crearPartida(mapa, jugadores, nombres, aleatorio)` valida los nombres con `validarNombresJugadores`, baraja el mazo, coloca ranas y vegetación, sortea las cigüeñas y deja `turnoJugador` en el primer jugador con rana, devolviendo `{ partida, aviso, avisosVegetacion, avisosRanas }`; `finalizarOleada` devuelve `{ ok: false, error, partida }` si falta algún turno de rana y, si la ronda está completa, `{ ok: true, partida, aviso }` con una partida nueva y el turno reiniciado; `aparecerCiguena` devuelve una partida nueva con la cigüeña añadida (con el tipo de la carta superior robada del mazo) o un error sin modificar la original ni gastar cartas; `aparecerRanas` devuelve `{ partida, avisos }` con una rana por jugador colocada sobre nenúfares (idempotente para quien ya tiene rana), y `aparecerVegetaciones` devuelve `{ partida, avisos }` con las vegetaciones iniciales colocadas.
- Las reglas de movimiento de las ranas viven en `Script/dominio/reglas/movimientoRana.js` (`moverRana`, `ranaDelTurno`, `comprobarTurnoRana`, `comprobarOleadaFinalizable`, `calcularSectorRana`): turno por número de jugador saltando a quienes no tienen rana, destino libre de otras ranas y cigüeñas, paso de turno en la propia casilla, `sector` recalculado al moverse (`null` fuera de cuadrantes) e inmutabilidad de partida y mapa.
- El catálogo de tipos de cigüeña y la composición del mazo viven en `Script/dominio/constantes/tiposCiguena.js` (`TIPOS_CIGUENA`, `MAZO_CIGUENA`, `TAMANO_MAZO_CIGUENA`, `obtenerTipoCiguena`, `esTipoCiguenaValido`); el lienzo y los paneles leen los colores y nombres de ahí sin repetirlos.
- Los nombres escritos en la preparación se mantienen en el componente `preparacionPartida.js` (por posición de jugador) y solo pasan a la partida al pulsar **Empezar partida**; el almacén de juego sigue guardando únicamente fase, mapa, número de jugadores, partida y preferencias de vista.
- `Script/dominio/reglas/preferenciasVista.js` normaliza las preferencias de vista (visibilidad e intensidad del fondo, colores hexadecimales de los terrenos del catálogo y elementos del mapa ocultos) y descarta valores no válidos. El catálogo de elementos ocultables vive en `Script/dominio/constantes/elementosMapa.js`.
- El mapa elegido se guarda como referencia en `partida.mapa`, pero el modo juego nunca despacha acciones del editor, no autoguarda el mapa y no llama a las funciones de guardado de la biblioteca. Las únicas escrituras en `localStorage` son las preferencias de vista en su clave propia.
- Las preferencias de vista se cargan al iniciar la aplicación y se guardan al cerrar el diálogo de ajustes; los cambios en vivo actualizan el almacén y repintan el mapa sin reconstruir el panel de partida.

## Renderizado

Se usan dos canvas superpuestos dentro de `.area-lienzo`:

1. Canvas principal (`lienzo-mapa` en el editor; `lienzo-juego-mapa` en el modo juego): terreno, fondo, cuadrícula, cobertura, cuadrantes, spawns, vegetaciones, cigüeñas, ranas y borde.
2. Canvas de interacción (`lienzo-interaccion` en el editor; `lienzo-juego-interaccion` en el modo juego): hover, selección y previsualizaciones en el editor; en el modo juego recibe la navegación y dibuja los resaltados de la rana del turno y de la rana seleccionada (`dibujarResaltadoRana`, solo si **Ranas** es visible).

Orden de dibujo del canvas principal:

```text
papel
→ terrenos
→ imagen de calco
→ cuadrícula (si está activa)
→ avisos de cobertura (si están activos)
→ cuadrantes y etiquetas
→ números de spawn
→ vegetaciones (solo si el estado incluye vegetaciones)
→ previsualización del movimiento de las cigüeñas (si tienen camino)
→ cigüeñas (solo si el estado incluye cigüeñas)
→ ranas (solo si el estado incluye ranas)
→ borde exterior
```

El modo juego pasa `mostrarCuadricula`, `mostrarSectores`, `mostrarCamposCiguenas`, `mostrarCiguenas`, `mostrarRanas` y `mostrarVegetaciones` derivados de `preferenciasVista.elementosVisibles` (ausente = visible), `mostrarCobertura: false`, `coloresTerreno` y `fondoVista` (`visible` y `opacidad` opcionales), además de las cigüeñas, ranas y vegetaciones solo en partida, y `ranaTurno` / `ranaSeleccionada` (resaltados de interfaz que se dibujan en el canvas de interacción con `dibujarResaltadoRana` cuando **Ranas** es visible). El editor no envía esos indicadores y el renderizador los trata como visibles salvo `false` explícito. Ocultar un elemento solo salta su llamada de dibujo: el estado, la partida y los paneles no cambian. Antes de las cigüeñas, `dibujarCaminosCiguenas` oscurece con el color de cada tipo (en transparencia) las casillas de `ciguena.camino`, marcando más el destino; a zoom bajo dibuja un punto del color. Las cigüeñas se dibujan con `dibujarCiguenas`: con la imagen PNG de su tipo, recortada de márgenes transparentes, centrada en la celda, escalada sin deformar hasta llenar la celda en su lado mayor y rotada según `ciguena.direccion` (la imagen apunta al norte; 0°, 90°, 180° o 270°); si falta la imagen del tipo se dibuja una ficha circular de su color sin número. Las ranas se dibujan con `dibujarRanas` como fichas circulares turquesa (`#16a085`) numeradas con el número de jugador. Las vegetaciones se dibujan con `dibujarVegetaciones` usando la imagen única de la vegetación, recortada de márgenes transparentes, centrada en la celda, escalada sin deformar hasta llenar la celda en su lado mayor y sin rotación; mientras carga o si falta la imagen se dibuja una ficha circular verde (`#3f8f4a`) sin número. Si la casilla en pantalla mide menos de 13 px se dibuja un punto del color del tipo (o verde para la vegetación) para localizarlas.

`dibujarTerrenos(ctx, mapa, coloresTerreno)` usa el color del catálogo salvo que exista un override para el id de ese terreno. `dibujarFondo(ctx, mapa, imagen, vista)` usa `mapa.fondo.visible` y `mapa.fondo.opacidad` salvo que `vista` aporte `visible` u `opacidad`. El editor llama a ambas funciones sin overrides, por lo que su dibujado no cambia. El botón **Ajustes** del modo juego abre `panelAjustesVista`, que edita esos overrides y las casillas de elementos del mapa en vivo y los persiste al cerrar.

La cámara mantiene `escala`, `x` e `y`. El tamaño lógico de casilla es 32 px antes del zoom. Las posiciones del fondo se guardan en unidades de casilla para que no dependan del zoom.

Optimizaciones:

- El hover solo repinta el canvas de interacción.
- Los paneles pesados se actualizan con retardo de 120 ms tras cambios rápidos.
- La cuadrícula se oculta con zoom muy bajo.
- Los números de spawn se ocultan cuando la casilla es demasiado pequeña; se sustituyen por un punto para localizar los spawns.

Navegación del modo juego (`Script/interfaz/lienzo/navegacion.js`): rueda para zoom en el punto del cursor, arrastre con el puntero para desplazar (a partir de un umbral de 5 px), doble clic para encajar y aviso `alPulsarCasilla` al soltar un clic sin arrastre (el callback devuelve `true` si consume el clic y entonces no se dispara el encaje por doble clic); los botones `−`, `+` y **Encajar** llaman a las operaciones equivalentes del renderizador.

## Persistencia

`Script/infraestructura/almacenamientoLocal.js`:

- Sesión de trabajo del editor: `guerrilla-pantano:sesion`.
- Índice de biblioteca: `guerrilla-pantano:plantillas`.
- Documento de cada plantilla: `guerrilla-pantano:plantilla:<id>`.
- Preferencias de vista del modo juego: `guerrilla-pantano:preferencias-vista`.

`Script/infraestructura/archivosJson.js`:

- Importar archivo JSON validado.
- Exportar documento con nombre seguro.
- Cargar la plantilla de ejemplo desde `Recurso/plantillas/`.

La imagen de fondo se reduce a un data URL y se embebe en el JSON. Esto hace las plantillas portables, a cambio de ocupar espacio en `localStorage`.

El modo juego no guarda la partida ni modifica la sesión del editor o las plantillas: lee plantillas de la misma biblioteca local o de archivos JSON y solo escribe sus preferencias de vista en `guerrilla-pantano:preferencias-vista`. Si el JSON de preferencias está corrupto, se descarta con un aviso por consola y se usan los valores por defecto. Al recargar `juego.html` se pierde la partida en curso y se vuelve al paso de elegir mapa, pero se recuperan los ajustes de vista.

## Validación

`Script/dominio/servicios/validacionMapa.js` evalúa:

- Cobertura total del mapa.
- Solapes entre cuadrantes.
- Spawns fuera de cuadrante.
- Spawns en cuadrantes sin número de grupo.
- Spawns dentro de un cuadrante sin número de casilla.
- Números de casilla repetidos dentro de un mismo cuadrante.
- Presencia o ausencia de casillas de spawn.

`Script/dominio/reglas/cuadrantes.js` calcula la cobertura y el índice de cuadrante por casilla. `Script/dominio/reglas/spawns.js` gestiona la capa superpuesta de spawn y su numeración por casilla (`N.M`): marca y quita spawns sin tocar el terreno, reconcilia la numeración al crear/mover/eliminar cuadrantes y valida las ediciones manuales. El renderizador dibuja el suelo con `terrenos` y, encima, los identificadores de spawn de `casillasSpawn`.

El paso **Preparar partida** del modo juego reutiliza `evaluarMapa` para mostrar errores y advertencias y añade avisos propios: si no hay casillas de spawn dentro de cuadrantes, si hay menos de 16 casillas de spawn disponibles, si el mapa no tiene cuadrantes, si no hay nenúfares dentro de cuadrantes o hay menos de 8, si algún sector no tiene casillas de tierra sin spawn suficientes para su cuota de vegetación (3 en impares, 4 en pares), o un mensaje de confirmación cuando el mapa no presenta problemas para la partida.

## Módulos del modo juego

| Archivo | Responsabilidad |
|---|---|
| `Script/dominio/constantes/tiposCiguena.js` | Catálogo de tipos de cigüeña (id, nombre, color, imagen, descripción), catálogo de direcciones (`DIRECCIONES_CIGUENA`: id, etiqueta, nombre, ángulo) y valores por defecto, composición `MAZO_CIGUENA`, tamaño del mazo y helpers `obtenerTipoCiguena`, `esTipoCiguenaValido`, `obtenerDireccionCiguena` y `esDireccionCiguenaValida`. |
| `Script/dominio/modelo/partida.js` | Define `Ciguena`, `Rana`, `Vegetacion` y `Partida` y crea sus objetos con `crearCiguena`, `crearRana`, `crearVegetacion` y `crearEstadoPartida`; exporta `LONGITUD_MAXIMA_NOMBRE_JUGADOR`, `normalizarNombresJugadores`, `primerJugadorConRana` y `siguienteJugadorConRana`. `Ciguena` incluye `tipo`; `Rana.sector` admite `null`; `Partida` incluye `mazoCiguena` y `turnoJugador`. |
| `Script/dominio/reglas/partida.js` | Constantes (`2–8` jugadores, `3` oleadas, `4` estaciones con aparición, máximo `16` cigüeñas, `3`/`4` vegetaciones por sector impar/par), `TABLA_APARICIONES`, `tablaApariciones`, `aparicionesEnEstacion`, `crearMazoCiguena`, `sectoresConSpawn`, `calcularDireccionCiguena`, `aparecerCiguena`, `sectoresConNenufar`, `aparecerRanas`, `vegetacionesPorSector`, `sectoresConTierra`, `aparecerVegetaciones`, `validarNombresJugadores`, `crearPartida` y `finalizarOleada` (que exige la ronda de ranas completa, mueve las cigüeñas antes de avanzar y reinicia `turnoJugador`). |
| `Script/dominio/reglas/movimientoCiguena.js` | Reglas comunes de movimiento y visión de cigüeñas: `MOVIMIENTOS_CIGUENA` (3), `VISION_CIGUENA_CASILLAS` (3), `TERRENO_OBSTACULO_CIGUENA`, `planificarCaminosCiguenas` (calcula `ciguena.camino` sin mover) y `moverCiguenas` (ejecuta los caminos). |
| `Script/dominio/reglas/movimientoRana.js` | Reglas de movimiento de ranas: `moverRana`, `ranaDelTurno`, `comprobarTurnoRana`, `comprobarOleadaFinalizable` y `calcularSectorRana`. Turno por número de jugador, destinos libres de ranas y cigüeñas, paso de turno y sector recalculado. |
| `Script/dominio/constantes/elementosMapa.js` | Catálogo `ELEMENTOS_MAPA` (`cuadricula`, `sectores`, `campos_ciguenas`, `ciguenas`, `ranas`, `vegetacion`) e `IDS_ELEMENTO_MAPA` para los elementos del mapa que se pueden ocultar en Ajustes. |
| `Script/dominio/reglas/preferenciasVista.js` | `crearPreferenciasVistaIniciales`, `normalizarColorHex`, `normalizarIntensidadFondo` y `normalizarPreferenciasVista` para los ajustes de vista (fondo, colores de terrenos y elementos ocultos). |
| `Script/utilidades/aleatorio.js` | Generador pseudoaleatorio determinista `crearAleatorio(semilla)` para inyectar en las reglas y en las pruebas. |
| `Script/estado/almacenPartida.js` | Estado inicial del modo juego (incluidas las preferencias de vista) y almacén en memoria. |
| `Script/interfaz/componentes/selectorMapas.js` | Lista la biblioteca local solo con acción **Jugar**; botones de ejemplo e importación; aviso de solo lectura. |
| `Script/interfaz/componentes/preparacionPartida.js` | Resumen del mapa (incluidos nenúfares), avisos, selector de jugadores de 2 a 8, campos de nombre obligatorios por jugador (máx. 24 caracteres, conservados al cambiar el número), ayuda de ranas y vegetación, resumen de la composición del mazo de cigüeñas y tabla de apariciones. |
| `Script/interfaz/componentes/panelPartida.js` | Panel de nombres de jugadores con su estado de turno, estación, oleada, indicador del turno de las ranas, botón **Finalizar oleada** (deshabilitado hasta completar la ronda), total y lista de ranas (sector actual y rana del turno resaltada), total y lista de cigüeñas con su tipo, dirección y mazo restante, y total y lista de vegetaciones. |
| `Script/interfaz/componentes/panelAjustesVista.js` | Diálogo de ajustes de vista: visibilidad e intensidad del fondo, color por terreno, casillas de elementos del mapa visibles y restablecimiento. |
| `Script/interfaz/lienzo/navegacion.js` | Zoom con rueda, desplazamiento con arrastre, encaje con doble clic y aviso de clic sin arrastre sobre una casilla (`alPulsarCasilla`). |
| `Script/app/composicionJuego.js` | Orquestación completa del modo juego. |
| `Script/app/sincronizacionImagenesCiguena.js` | Carga las imágenes de los tipos de cigüeña, calcula su recorte de márgenes transparentes y las entrega al renderizador. |
| `Script/app/sincronizacionImagenesVegetacion.js` | Carga la imagen única de la vegetación (`RUTA_IMAGEN_VEGETACION`), calcula su recorte de márgenes transparentes y la entrega al renderizador. |
| `Script/app/arranqueJuego.js` | Punto de entrada de `juego.html` y aviso de error fatal. |
| `Script/pruebas/partida.pruebas.mjs` | Pruebas automáticas de catálogo y mazo de tipos de cigüeña, direcciones de aparición, tablas, nombres de jugadores, progresión, colocación de cigüeñas, ranas y vegetación inicial. |
| `Script/pruebas/movimientoCiguena.pruebas.mjs` | Pruebas automáticas del movimiento común: vuelo recto, bordeo, agua profunda, bordes con reaparición, estorbo entre cigüeñas y coincidencia previsualización/movimiento. |
| `Script/pruebas/movimientoRana.pruebas.mjs` | Pruebas automáticas del movimiento de ranas: orden de turno, saltos de jugadores sin rana, destinos permitidos y bloqueados, pasar turno, sector recalculado, inmutabilidad y bloqueo de `finalizarOleada` hasta completar la ronda. |
| `Script/pruebas/preferenciasVista.pruebas.mjs` | Pruebas automáticas de normalización de colores, intensidad y preferencias inválidas. |

Las reglas completas del modo juego están en [modo-juego.md](../mecanicas/modo-juego.md).

## Puntos de extensión previstos

- **Reglas propias de cada tipo de cigüeña:** las reglas comunes de movimiento y visión ya viven en `dominio/reglas/movimientoCiguena.js` (`planificarCaminosCiguenas`, `moverCiguenas`). Falta definir qué objetivos persigue o ataca cada tipo y cómo se detiene a interactuar (la visión de 3 casillas en los 8 lados ya está documentada). `Partida.ciguenas` guarda posición, dirección y `camino`.
- **Resto de fichas y turnos de jugadores:** `Partida.ranas` guarda la rana de cada jugador, su posición y su `sector` actual, y `Partida.turnoJugador` marca el turno (1 → N). El movimiento básico ya está en `movimientoRana.js` (cualquier casilla libre de ranas y cigüeñas, con paso de turno) y **Finalizar oleada** se habilita al completar la ronda; faltan las interacciones con cigüeñas, vegetación y otros jugadores, el coste de movimiento y el resto de fichas.
- **Efecto de la vegetación:** `Partida.vegetaciones` ya guarda las casillas ocupadas y sus fichas (junto con el terreno `vegetacion`) bloquean el paso de las cigüeñas. Falta decidir si afecta también a los jugadores y si puede destruirse o retirarse al interactuar.
- **Guardar o continuar partidas:** crear un almacén de partidas separado de la sesión del editor y de la biblioteca de plantillas.
- **Varios grupos por cuadrante:** el modelo actual permite un número de grupo por cuadrante y un número de casilla por spawn. Si se necesita más granularidad, añadir el campo correspondiente y ajustar `spawns.js`.
- **Nuevas plantillas de terreno:** ampliar únicamente `dominio/constantes/terrenos.js`; la paleta y el renderizador se adaptan.

## Pruebas

Las pruebas automáticas y la lista de comprobación manual se mantienen en [manuales.md](../pruebas/manuales.md).
