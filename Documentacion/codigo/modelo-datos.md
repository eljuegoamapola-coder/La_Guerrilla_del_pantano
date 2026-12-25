# Modelo de datos

## Documento de mapa

Una plantilla se guarda como un objeto JSON versionado. Ejemplo abreviado:

```json
{
  "esquema": 3,
  "id": "mapa-...",
  "nombre": "Ejemplo 16 × 16",
  "descripcion": "Plantilla de demostración.",
  "ancho": 16,
  "alto": 16,
  "terrenoBase": "tierra",
  "terrenos": ["tierra", "agua_poco_profunda", "..."],
  "casillasSpawn": [false, true, false, "..."],
  "numerosCasillaSpawn": [null, 1, null, "..."],
  "cuadrantes": [
    {
      "id": "cuadrante-...",
      "nombre": "Cuadrante A",
      "numeroSpawn": 40,
      "color": "#e07a2f",
      "x": 0,
      "y": 0,
      "ancho": 8,
      "alto": 8
    }
  ],
  "fondo": {
    "visible": false,
    "opacidad": 0.5,
    "x": 0,
    "y": 0,
    "anchoCeldas": 16,
    "imagen": null,
    "nombre": "",
    "anchoOriginal": 0,
    "altoOriginal": 0
  },
  "creado": "2026-12-13T00:00:00.000Z",
  "actualizado": "2026-12-13T00:00:00.000Z"
}
```

La plantilla completa de ejemplo está en `Recurso/plantillas/ejemplo-16x16.json`.

## Campos del mapa

| Campo | Tipo | Regla |
|---|---|---|
| `esquema` | entero | Versión del formato. Actualmente `3`. |
| `id` | texto | Identificador estable de la plantilla. |
| `nombre` | texto | No vacío; la interfaz impide dejarlo en blanco. |
| `descripcion` | texto | Opcional. |
| `ancho`, `alto` | entero | 1–100. |
| `terrenoBase` | ID de terreno | Relleno inicial y destino del borrador. |
| `terrenos` | array | Longitud exactamente `ancho × alto`; suelo de cada casilla. Nunca contiene `spawn_ciguena`. |
| `casillasSpawn` | array | Longitud `ancho × alto`; `true` si la casilla tiene un spawn de cigüeña superpuesto. |
| `numerosCasillaSpawn` | array | Longitud `ancho × alto`; número de casilla de cada spawn (1–999) o `null`. Solo tiene valor donde `casillasSpawn` es `true`. |
| `cuadrantes` | array | Rectángulos dentro del mapa, sin solapes. |
| `fondo` | objeto | Imagen de calco y su transformación. |
| `creado`, `actualizado` | ISO 8601 | Metadatos de fecha. |

## Terrenos

| ID | Nombre | Color del editor |
|---|---|---|
| `agua_poco_profunda` | Agua poco profunda | `#9ed8ef` |
| `agua_profunda` | Agua profunda | `#1d5f9a` |
| `vegetacion` | Vegetación | `#3f8f4a` |
| `nenufar` | Nenúfar | `#f2cf4a` |
| `tierra` | Tierra | `#a97b50` |
| `nido_huevos` | Nidos de huevos | `#cf3f38` |

El catálogo y los colores viven en `Script/dominio/constantes/terrenos.js`.

El spawn de cigüeña **no es un terreno**: es un marcador (`MARCADOR_SPAWN`) que se pinta encima del suelo. Su presencia se guarda en `casillasSpawn` y su número en `numerosCasillaSpawn`. En la paleta aparece como un elemento más, con id `spawn_ciguena`, pero nunca se escribe dentro de `terrenos`.

## Índice de una casilla

El array `terrenos` se recorre por filas:

```text
indice = y * ancho + x
```

Con `ancho = 16`, la casilla `(3, 2)` está en `indice = 2 * 16 + 3 = 35`.

## Cuadrantes

Un cuadrante es un rectángulo alineado con la cuadrícula:

```json
{
  "id": "cuadrante-...",
  "nombre": "Cuadrante A",
  "numeroSpawn": 40,
  "color": "#e07a2f",
  "x": 0,
  "y": 0,
  "ancho": 8,
  "alto": 8
}
```

Reglas:

- `x`, `y`, `ancho` y `alto` son enteros.
- El rectángulo debe quedar dentro del mapa.
- No puede solaparse con otro cuadrante.
- Para exportar, la unión de todos los cuadrantes debe cubrir todas las casillas.
- `numeroSpawn` puede ser `null` mientras el cuadrante no tenga grupo; al exportar se avisa si hay casillas de spawn sin número.

### Números de spawn

Cada casilla con spawn superpuesto se identifica con dos números, escritos como `N.M`:

- `N` es el **número de cuadrante**: la posición del cuadrante en la lista (1, 2, 3...). No se guarda; se calcula a partir del orden de `mapa.cuadrantes`.
- `M` es el **número de casilla**: un entero entre 1 y 999, guardado en `mapa.numerosCasillaSpawn`.

El número de casilla se asigna automáticamente al marcar: cada nueva casilla de spawn recibe el **máximo número ya usado en su cuadrante + 1**, de modo que en otro cuadrante la numeración empieza de nuevo en 1. No se reutilizan huecos: si se quita un spawn y se vuelve a marcar, recibe el siguiente número.

Se puede editar manualmente con la herramienta **Seleccionar** (atajo `S`): se admite cualquier entero de 1 a 999, siempre que no esté repetido dentro del mismo cuadrante.

El número de grupo (`numeroSpawn`) pertenece al cuadrante y es independiente: se edita en las propiedades del cuadrante y se sigue mostrando como `G40` en la barra de estado.

Si un cuadrante se divide, las dos mitades conservan los números de casilla existentes (no se renumeran). Si un cuadrante se elimina o mueve, las casillas que quedan fuera pierden su número y lo recuperan si otro cuadrante las cubre. El suelo de la casilla nunca se ve afectado por añadir o quitar un spawn.

## Fondo de calco

| Campo | Descripción |
|---|---|
| `visible` | Muestra u oculta la imagen. |
| `opacidad` | 0–1. |
| `x`, `y` | Posición en unidades de casilla (puede ser fraccionaria). |
| `anchoCeldas` | Ancho de la imagen medido en casillas. |
| `imagen` | Data URL de la imagen o `null`. |
| `nombre` | Nombre original del archivo. |
| `anchoOriginal`, `altoOriginal` | Dimensiones de la imagen procesada; se usan para conservar la proporción. |

La imagen se redimensiona a un máximo de 2400 px de lado y se reduce hasta quedar alrededor de 1,2 MB de data URL, para dejar margen a la sesión y a la biblioteca en `localStorage`.

## Estado del modo juego

El modo juego no modifica la plantilla: usa el documento de mapa como referencia de solo lectura y mantiene su propio estado en memoria. Sus preferencias de vista se guardan aparte en `localStorage` sin tocar la plantilla ni la sesión del editor.

### Estado de la aplicación de juego

`Script/estado/almacenPartida.js` define `EstadoJuego`:

| Campo | Tipo | Descripción |
|---|---|---|
| `fase` | `'mapa' \| 'preparacion' \| 'partida'` | Paso visible de la interfaz. Empieza en `'mapa'`. |
| `mapa` | `DocumentoMapa \| null` | Plantilla elegida o `null` antes de elegirla. Se usa en solo lectura. |
| `jugadores` | entero (`2–8`) | Número de jugadores seleccionado en la preparación. Valor inicial: `4`. |
| `partida` | `Partida \| null` | Partida en curso, o `null` fuera de la fase `'partida'`. |
| `preferenciasVista` | `PreferenciasVista` | Overrides de vista (fondo, colores de terrenos y elementos del mapa ocultos). Se carga al iniciar y se guarda al cerrar el diálogo de ajustes. |

`crearEstadoPartidaInicial()` devuelve `{ fase: 'mapa', mapa: null, jugadores: 4, partida: null, preferenciasVista: crearPreferenciasVistaIniciales() }`. `crearAlmacenPartida(estadoInicial)` expone `obtenerEstado()`, `suscribir(suscriptor)` y `actualizar(cambios)`; este último reemplaza parcialmente el estado y notifica a los suscriptores. No hay historial.

### Preferencias de vista

`Script/dominio/reglas/preferenciasVista.js` define `PreferenciasVista`:

| Campo | Tipo | Descripción |
|---|---|---|
| `fondoVisible` | `boolean \| null` | Fuerza si se ve el fondo de calco. `null` usa `mapa.fondo.visible`. |
| `fondoIntensidad` | `number \| null` | Opacidad del fondo entre `0` y `1`. `null` usa `mapa.fondo.opacidad`. |
| `coloresTerreno` | `Record<string, string>` | Color `#rrggbb` por id de terreno. Una clave ausente usa el color del catálogo. |
| `elementosVisibles` | `Record<string, false>` | Solo guarda `false` para los elementos del mapa ocultos (`IDS_ELEMENTO_MAPA` de `dominio/constantes/elementosMapa.js`). Un id ausente significa visible. |

- `crearPreferenciasVistaIniciales()` devuelve `{ fondoVisible: null, fondoIntensidad: null, coloresTerreno: {}, elementosVisibles: {} }`.
- `normalizarPreferenciasVista(datos)` acepta solo booleanos para `fondoVisible`, números finitos para `fondoIntensidad` (limitados a `0–1`), colores hexadecimales válidos para los ids de `IDS_TERRENO` y `false` para los ids de `IDS_ELEMENTO_MAPA` en `elementosVisibles`. Descarta colores de terrenos desconocidos, el marcador de spawn, ids de elementos desconocidos y valores no válidos.
- `normalizarColorHex(valor)` admite `#rgb` y `#rrggbb` y devuelve `#rrggbb` en minúsculas o `null`.
- Estas preferencias solo se aplican al dibujado de `juego.html`: no modifican el mapa, el catálogo ni el editor.

### Movimiento de las cigüeñas

`Ciguena` incluye `camino`: lista ordenada de `{x, y}` con las casillas del próximo movimiento, sin el origen y con el destino como última casilla. Se normaliza en `crearCiguena` descartando posiciones no enteras o negativas. La calcula `planificarCaminosCiguenas(partida, aleatorio)` (`Script/dominio/reglas/movimientoCiguena.js`) y la ejecuta `moverCiguenas(partida)`: al finalizar una oleada, cada cigüeña salta a la última casilla de su camino y la lista queda vacía hasta que se vuelve a planificar. `direccion` no cambia al moverse. Las reglas completas están en [modo-juego.md](../mecanicas/modo-juego.md#movimiento-de-las-cigüeñas).

### Tipos de cigüeña y mazo de cartas

`Script/dominio/constantes/tiposCiguena.js` centraliza el catálogo de tipos y la composición del mazo, igual que `terrenos.js` centraliza los terrenos:

| Tipo (`id`) | Nombre | Cartas en el mazo | Color | Imagen |
|---|---|---:|---|---|
| `reproductora` | Reproductora | 5 | `#b9412f` | `Recurso/imagenes/Ciguenas/Reproductora.png` |
| `territorial` | Territorial | 4 | `#2f6fa3` | `Recurso/imagenes/Ciguenas/Territorial.png` |
| `hambrienta` | Hambrienta | 3 | `#c98a12` | `Recurso/imagenes/Ciguenas/Hambrienta.png` |
| `cazadora` | Cazadora | 2 | `#7d4b9e` | `Recurso/imagenes/Ciguenas/Cazadora.png` |
| `merodeadora` | Merodeadora | 2 | `#5f6f7d` | `Recurso/imagenes/Ciguenas/Merodeadora.png` |

- `TIPOS_CIGUENA` contiene `{ id, nombre, color, imagen, descripcion }` por tipo; `IDS_TIPO_CIGUENA` es la lista de ids.
- `TIPO_CIGUENA_POR_DEFECTO` es `'reproductora'`.
- `MAZO_CIGUENA` contiene `{ tipo, cantidad }` por tipo y `TAMANO_MAZO_CIGUENA` suma las cantidades (16, igual que `MAXIMO_CIGUENAS`).
- `obtenerTipoCiguena(id)` devuelve la definición del tipo o `undefined`; `esTipoCiguenaValido(id)` comprueba si existe en el catálogo.
- Los colores de tipo no son personalizables desde los ajustes de vista en esta fase.

Direcciones de cigüeña (`DIRECCIONES_CIGUENA`, en el mismo archivo):

| `id` | Etiqueta | Nombre | `angulo` (grados, 0 = norte) |
|---|---|---|---:|
| `n` | N | Norte | 0 |
| `e` | E | Este | 90 |
| `s` | S | Sur | 180 |
| `o` | O | Oeste | 270 |

- `IDS_DIRECCION_CIGUENA` es `['n', 'e', 's', 'o']`; `DIRECCION_CIGUENA_POR_DEFECTO` es `'n'`.
- `obtenerDireccionCiguena(id)` y `esDireccionCiguenaValida(id)` consultan el catálogo.
- Las imágenes de tipo apuntan originalmente al norte; el ángulo indica cuánto se rotan en el mapa.

### Partida, cigüeñas, ranas y vegetación

`Script/dominio/modelo/partida.js` define:

```js
// Partida
{
  mapa,             // DocumentoMapa en solo lectura
  jugadores,        // entero de 2 a 8
  nombresJugadores, // string[]: un nombre no vacío por jugador, en orden (máx. 24 caracteres)
  estacion,         // entero, empieza en 1
  oleada,           // entero de 1 a 3
  ciguenas,         // Ciguena[]
  mazoCiguena,      // string[]: tipos de las cartas que quedan por robar (la primera es la superior)
  ranas,            // Rana[] (una por jugador, colocadas al iniciar la partida)
  vegetaciones,     // Vegetacion[] (colocadas al iniciar la partida)
  turnoJugador,     // número de jugador (1..N) al que le toca mover su rana, o null si ya han movido todos
}

// Ciguena
{
  id,            // texto con prefijo «ciguena-»
  x,             // columna de la casilla actual
  y,             // fila de la casilla actual
  sector,        // número de cuadrante (posición en mapa.cuadrantes, empezando en 1)
  numeroCasilla, // número de casilla de spawn dentro del sector, o null
  estacion,      // estación en la que apareció
  tipo,          // id de tipo de cigüeña (ver tiposCiguena.js)
  direccion,     // dirección a la que mira: 'n' | 'e' | 's' | 'o' (no cambia al moverse)
  camino,        // Array<{x, y}>: casillas del próximo movimiento (sin origen; la última es el destino)
}

// Rana
{
  id,            // texto con prefijo «rana-»
  jugador,       // número de jugador (1-based, posición en nombresJugadores)
  x,             // columna de la casilla actual
  y,             // fila de la casilla actual
  sector,        // número de cuadrante de la casilla actual (posición en mapa.cuadrantes + 1), o null si está fuera de todo cuadrante
}

// Vegetacion
{
  id,            // texto con prefijo «vegetacion-»
  x,             // columna de la casilla de tierra
  y,             // fila de la casilla de tierra
  sector,        // número de cuadrante (posición en mapa.cuadrantes, empezando en 1)
}
```

- `crearCiguena(datos)` normaliza una cigüeña: genera un `id` con `crearId('ciguena')` si no se proporciona, convierte `x`, `y` y `sector` a número, deja `numeroCasilla` en `null` si no es entero, asigna `estacion: 1` por defecto, guarda `tipo` si existe en el catálogo o `TIPO_CIGUENA_POR_DEFECTO` en caso contrario, y guarda `direccion` si existe en el catálogo de direcciones o `DIRECCION_CIGUENA_POR_DEFECTO` (`'n'`) en caso contrario. `camino` se normaliza como lista de `{x, y}` enteros no negativos (vacía si no se indica).
- `calcularDireccionCiguena(mapa, x, y)` (en `Script/dominio/reglas/partida.js`) calcula la dirección de aparición: mira hacia dentro del mapa, en contra del borde más cercano de la casilla (`izquierda → 'e'`, `derecha → 'o'`, `arriba → 's'`, `abajo → 'n'`). En los empates gana el eje horizontal y, dentro de él, la izquierda antes que la derecha; después el vertical, arriba antes que abajo. En el centro exacto (cuatro distancias iguales) y en un mapa de 1×1 devuelve `'n'`. No consume números aleatorios.
- `crearRana(datos)` normaliza una rana: genera un `id` con `crearId('rana')` si no se proporciona, convierte `jugador`, `x` e `y` a número y deja `sector` en el entero positivo indicado o en `null` si falta o no es un entero positivo (rana fuera de todo cuadrante).
- `crearVegetacion(datos)` normaliza una vegetación: genera un `id` con `crearId('vegetacion')` si no se proporciona y convierte `x`, `y` y `sector` a número.
- `crearEstadoPartida(datos)` crea una `Partida` con `estacion: 1`, `oleada: 1`, `nombresJugadores` normalizados a partir de `datos.nombresJugadores`, copias superficiales de `ciguenas`, `mazoCiguena`, `ranas` y `vegetaciones` si no se indican otros valores, y `turnoJugador`: si `datos.turnoJugador` es `undefined`, se calcula con `primerJugadorConRana(ranas, jugadores)` (primer jugador con rana o `null`); si es entero se respeta y si es `null` se deja `null`. El modelo exporta `primerJugadorConRana(ranas, jugadores)` y `siguienteJugadorConRana(ranas, jugadores, jugadorActual)` para el orden de turno (1 → N), saltando jugadores sin rana.
- `mazoCiguena` guarda solo los ids de tipo de las cartas que quedan; la carta robada desaparece de la lista. `crearPartida` lo inicializa con `crearMazoCiguena(aleatorio)` (ver [modo-juego.md](../mecanicas/modo-juego.md#mazo-de-cigüeñas)).
- `LONGITUD_MAXIMA_NOMBRE_JUGADOR` vale `24`. `normalizarNombresJugadores(nombres, jugadores)` recorta espacios, limita cada nombre a 24 caracteres, toma exactamente `jugadores` entradas y rellena con `Jugador N` las ausentes o vacías; es una normalización defensiva del modelo.
- La validación estricta de los nombres está en `Script/dominio/reglas/partida.js`: `validarNombresJugadores(nombres, jugadores)` exige una lista con un nombre no vacío por jugador (se permiten repetidos) y lanza un error descriptivo si falta alguno. `crearPartida(mapa, jugadores, nombres, aleatorio)` la aplica antes de crear la partida y guarda la lista normalizada en `partida.nombresJugadores`.
- El estado de una partida es inmutable a efectos de las reglas: `crearPartida`, `aparecerCiguena`, `aparecerRanas`, `aparecerVegetaciones`, `planificarCaminosCiguenas`, `moverCiguenas`, `moverRana` y `finalizarOleada` devuelven objetos nuevos y no modifican la partida recibida.
- `finalizarOleada` solo se admite cuando `turnoJugador === null` (todas las ranas han movido); si falta algún turno devuelve `{ ok: false, error, partida }` sin tocar la partida. Si se permite, devuelve `{ ok: true, partida, aviso }`: ejecuta primero los caminos de todas las cigüeñas (`moverCiguenas`), después avanza la oleada o estación (con sus apariciones), reinicia `turnoJugador` al primer jugador con rana y por último recalcula los caminos (`planificarCaminosCiguenas`). `crearPartida` también deja los caminos calculados y `turnoJugador` en el primer jugador con rana.
- Las posiciones de las cigüeñas son casillas de `mapa.casillasSpawn` situadas dentro de un cuadrante. El número de `sector` coincide con la posición del cuadrante en `mapa.cuadrantes` más uno. La ocupación se comprueba por coordenadas `x,y`, por lo que una casilla nunca puede repetirse aunque las cigüeñas procedan de estaciones distintas.
- Las ranas se colocan al iniciar la partida en casillas de `mapa.terrenos` iguales a `nenufar` dentro de un cuadrante (aunque tengan marcador de spawn); su `sector` inicial es la posición del cuadrante más uno. Nunca se repite casilla entre ranas, hay como máximo una rana por jugador y solo se crean al iniciar la partida. Después pueden moverse con `moverRana(partida, jugador, x, y)` (en `Script/dominio/reglas/movimientoRana.js`): exige que sea el turno de ese jugador, permite cualquier casilla del mapa salvo las ocupadas por otra rana o por una cigüeña (mover a la propia casilla cuenta como pasar turno), recalcula `sector` con la casilla destino (`null` fuera de todo cuadrante) y avanza `turnoJugador` al siguiente jugador con rana o a `null`. Devuelve `{ ok: true, partida, rana, paso }` o `{ ok: false, error, partida }`. `ranaDelTurno`, `comprobarTurnoRana`, `comprobarOleadaFinalizable` y `calcularSectorRana` completan la API de ese módulo.
- Las posiciones de las vegetaciones son casillas de `mapa.terrenos` iguales a `tierra` dentro de un cuadrante, sin marcador de spawn (`mapa.casillasSpawn[indice] !== true`). Su `sector` también es la posición del cuadrante más uno. Nunca se repite casilla y solo se crean al iniciar la partida.
- La tabla de apariciones y la progresión de estaciones y oleadas se describen en [modo-juego.md](../mecanicas/modo-juego.md); el mazo de cigüeñas y la dirección e imagen de cada tipo, el movimiento y la colocación de ranas y la colocación de vegetación inicial, en las secciones «Mazo de cigüeñas», «Movimiento de las ranas», «Aparición de ranas» y «Aparición de vegetación» del mismo documento.

### Partida sin persistencia y preferencias guardadas

La partida en curso no se guarda: al recargar o cerrar la página se pierde. El modo juego tampoco sobrescribe la sesión o las plantillas del editor. La única clave propia que escribe es `guerrilla-pantano:preferencias-vista`, que conserva los ajustes de vista entre sesiones.

## Persistencia local

### Sesión

```text
localStorage['guerrilla-pantano:sesion']
```

Contiene un envoltorio:

```json
{
  "version": 1,
  "guardadoEn": "2026-12-13T00:00:00.000Z",
  "mapa": { }
}
```

Se escribe con retardo tras los cambios y se recupera al abrir la aplicación. Si la sesión está corrupta se descarta y se avisa por consola.

### Biblioteca

```text
localStorage['guerrilla-pantano:plantillas']        → índice de resúmenes
localStorage['guerrilla-pantano:plantilla:<id>']    → documento completo
```

El índice guarda nombre, dimensiones, id y fecha de actualización. Cada documento se guarda por separado para poder eliminar una plantilla sin reescribir todas las demás.

### Preferencias de vista del modo juego

```text
localStorage['guerrilla-pantano:preferencias-vista']
```

Contiene un objeto normalizado, por ejemplo:

```json
{
  "fondoVisible": true,
  "fondoIntensidad": 0.8,
  "coloresTerreno": {
    "tierra": "#ff00ff"
  },
  "elementosVisibles": {
    "campos_ciguenas": false,
    "cuadricula": false
  }
}
```

Se carga al iniciar `juego.html`. Si no existe, se usan los valores por defecto (`null`, `null`, `{}` y `{}`). Si el JSON está corrupto o no es un objeto, se elimina la clave, se avisa por consola y se usan los valores por defecto. Se guarda al cerrar el diálogo **Ajustes de vista** (con **Aplicar**, ×, `Esc` o clic fuera).

## Importación

`deserializarDocumento()`:

1. Parsea el JSON.
2. Comprueba que sea un objeto.
3. Migra el esquema (se admiten 1 y 2, que se elevan a 3). En los esquemas anteriores, cada `spawn_ciguena` dentro de `terrenos` se convierte en una casilla de spawn superpuesta y su suelo pasa a ser el `terrenoBase` del mapa.
4. Normaliza dimensiones, terrenos, casillas de spawn, números de casilla, cuadrantes y fondo.
5. Rechaza terrenos desconocidos, longitudes incorrectas y cuadrantes fuera del mapa.

Los problemas de cobertura, como huecos o solapes, pueden cargarse como borrador y aparecen en la validación. Para exportar se pide confirmación si quedan errores. Al abrir o importar una plantilla con casillas de spawn sin número, se pregunta si se numeran automáticamente.

El modo juego reutiliza `deserializarDocumento()` a través de `Script/infraestructura/archivosJson.js` y de la carga de la biblioteca local. En el modo juego no se ofrece numerar ni editar la plantilla: el documento normalizado se conserva en solo lectura y las carencias se muestran como avisos en el paso **Preparar partida**.

## Versionado

Si se cambia el formato:

1. Incrementar `ESQUEMA_ACTUAL` en `Script/dominio/constantes/limites.js`.
2. Añadir la migración correspondiente en `Script/dominio/servicios/serializacion.js`.
3. Actualizar este documento y la plantilla de ejemplo.
