# Arquitectura

## Objetivo

El editor está diseñado para crecer desde un editor de plantillas hacia la gestión completa de turnos, spawns y movimientos de cigüeñas sin reescribir el núcleo. La prioridad es separar **reglas del juego**, **estado de la aplicación**, **interfaz** y **acceso al navegador**.

## Capas

| Capa | Carpeta | Responsabilidad |
|---|---|---|
| Dominio | `Script/dominio/` | Modelo, catálogo de terrenos, reglas puras, validación y serialización. Sin DOM. |
| Estado | `Script/estado/` | Almacén central, acciones, historial y selectores derivados. |
| Interfaz | `Script/interfaz/` | Canvas, cámara, puntero, componentes DOM, diálogos, notificaciones y atajos. |
| Infraestructura | `Script/infraestructura/` | `localStorage`, archivos JSON, descargas y preparación de imágenes. |
| Utilidades | `Script/utilidades/` | Geometría, generación de IDs y formato. Sin dependencias del proyecto. |
| Aplicación | `Script/app/` | Arranque y composición de todas las piezas. |
| Pruebas | `Script/pruebas/` | Pruebas de humo del dominio y del almacén con Node. No se cargan en el navegador. |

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

## Arranque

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
- `app/sincronizacionFondo.js`: carga de la imagen del documento en el canvas.
- `app/flujosMapa.js`: nuevo, abrir, guardar, exportar, importar y ejemplo.
- `app/flujosCuadrantes.js`: generación de rejilla y eliminación confirmada.
- `app/flujosFondo.js`: carga del tablero escaneado o de una imagen local.

## Estado y documento

El documento del mapa es inmutable. Cada operación devuelve un documento nuevo y comparte las partes no modificadas.

- El almacén (`Script/estado/almacen.js`) es el único punto que muta el estado global.
- `actualizarMapa(transformador, { registrar })` aplica una función pura y crea una entrada de historial si el documento cambió.
- `actualizarEditor(cambios)` cambia herramienta, terreno, selección o capas sin tocar el historial.
- `deshacer()` y `rehacer()` intercambian documentos completos del historial.
- `reemplazarDocumento()` carga un mapa y limpia el historial.

El historial conserva referencias a documentos inmutables, no copias completas. Un trazo de pincel completo se registra como una sola acción.

## Renderizado

Se usan dos canvas superpuestos dentro de `.area-lienzo`:

1. `lienzo-mapa`: terreno, fondo, cuadrícula, cobertura, cuadrantes, spawns y borde.
2. `lienzo-interaccion`: hover, previsualización de rectángulo y de cuadrante.

Orden de dibujo del canvas principal:

```text
papel
→ terrenos
→ imagen de calco
→ cuadrícula
→ avisos de cobertura
→ cuadrantes y etiquetas
→ números de spawn
→ borde exterior
```

La cámara mantiene `escala`, `x` e `y`. El tamaño lógico de casilla es 32 px antes del zoom. Las posiciones del fondo se guardan en unidades de casilla para que no dependan del zoom.

Optimizaciones:

- El hover solo repinta el canvas de interacción.
- Los paneles pesados se actualizan con retardo de 120 ms tras cambios rápidos.
- La cuadrícula se oculta con zoom muy bajo.
- Los números de spawn se ocultan cuando la casilla es demasiado pequeña; se sustituyen por un punto para localizar los spawns.

## Persistencia

`Script/infraestructura/almacenamientoLocal.js`:

- Sesión de trabajo: `guerrilla-pantano:sesion`.
- Índice de biblioteca: `guerrilla-pantano:plantillas`.
- Documento de cada plantilla: `guerrilla-pantano:plantilla:<id>`.

`Script/infraestructura/archivosJson.js`:

- Importar archivo JSON validado.
- Exportar documento con nombre seguro.
- Cargar la plantilla de ejemplo desde `Recurso/plantillas/`.

La imagen de fondo se reduce a un data URL y se embebe en el JSON. Esto hace las plantillas portables, a cambio de ocupar espacio en `localStorage`.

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

## Puntos de extensión previstos

- **Movimiento de cigüeñas:** añadir reglas puras en `dominio/reglas/` y un gestor de turnos en `estado/acciones/`. El documento de mapa ya contiene terreno, cuadrantes y grupos de spawn.
- **Spawn de vegetación:** añadir un tipo de marcador o una capa de estado de partida sin mezclarlo con la plantilla base.
- **Varios grupos por cuadrante:** el modelo actual permite un número de grupo por cuadrante y un número de casilla por spawn. Si se necesita más granularidad, añadir el campo correspondiente y ajustar `spawns.js`.
- **Nuevas plantillas de terreno:** ampliar únicamente `dominio/constantes/terrenos.js`; la paleta y el renderizador se adaptan.
