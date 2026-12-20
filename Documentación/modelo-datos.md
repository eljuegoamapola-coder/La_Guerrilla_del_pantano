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

## Importación

`deserializarDocumento()`:

1. Parsea el JSON.
2. Comprueba que sea un objeto.
3. Migra el esquema (se admiten 1 y 2, que se elevan a 3). En los esquemas anteriores, cada `spawn_ciguena` dentro de `terrenos` se convierte en una casilla de spawn superpuesta y su suelo pasa a ser el `terrenoBase` del mapa.
4. Normaliza dimensiones, terrenos, casillas de spawn, números de casilla, cuadrantes y fondo.
5. Rechaza terrenos desconocidos, longitudes incorrectas y cuadrantes fuera del mapa.

Los problemas de cobertura, como huecos o solapes, pueden cargarse como borrador y aparecen en la validación. Para exportar se pide confirmación si quedan errores. Al abrir o importar una plantilla con casillas de spawn sin número, se pregunta si se numeran automáticamente.

## Versionado

Si se cambia el formato:

1. Incrementar `ESQUEMA_ACTUAL` en `Script/dominio/constantes/limites.js`.
2. Añadir la migración correspondiente en `Script/dominio/servicios/serializacion.js`.
3. Actualizar este documento y la plantilla de ejemplo.
