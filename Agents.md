# Agents.md — La Guerrilla del pantano

## Qué es este proyecto

Editor web de plantillas para el juego de mesa **La Guerrilla del pantano**. Permite crear una cuadrícula, pintar terrenos, dividir el mapa en cuadrantes, asignar números de grupo de spawn de cigüeña, usar el tablero escaneado como fondo de calco y guardar o exportar la plantilla en JSON.

Esta entrega implementa **solo el editor de mapas**. La gestión de movimientos de cigüeñas, spawns de vegetación y turnos queda para fases posteriores.

## Cómo ejecutar

Desde la raíz del proyecto:

```bash
python3 -m http.server 8000
```

Abrir:

```text
http://localhost:8000/main.html
```

No abrir `main.html` con `file://`: los módulos ES y la carga del ejemplo o del tablero necesitan un servidor HTTP. Cualquier servidor estático equivalente sirve.

## Reglas para agentes

1. **Preguntar antes de asumir decisiones de producto.** Si un cambio afecta al modelo de datos, a la interpretación de los cuadrantes, al número de spawn o al alcance de una fase, preguntar al usuario en lugar de inventar la regla.
2. **No añadir frameworks, bundlers ni dependencias externas** sin aprobación explícita. El proyecto es HTML, CSS y JavaScript vanilla con módulos ES.
3. **Respetar la dirección de dependencias.** No importar `interfaz` desde `dominio`, `estado` o `infraestructura`. `app` es el único punto de composición.
4. **Mantener el documento inmutable.** Las reglas devuelven un documento nuevo; no mutar `mapa.terrenos`, `mapa.cuadrantes` ni `mapa.fondo` in situ.
5. **Toda mutación del documento pasa por el almacén** (`Script/estado/almacen.js`) y por acciones de `Script/estado/acciones/`. Así se conserva el historial.
6. **El catálogo de terrenos está centralizado** en `Script/dominio/constantes/terrenos.js`. No repetir colores, etiquetas ni identificadores en componentes.
7. **La interfaz y la documentación se escriben en español.** Los identificadores de código evitan tildes y eñes (`ciguena`, `vegetacion`, `nenufar`).
8. **Actualizar la documentación y las pruebas manuales** cuando cambie el modelo, una regla de validación o un flujo de usuario.
9. **No dejar código de depuración ni dependencias de una sesión de prueba** en el proyecto.
10. **Cuidar el rendimiento del lienzo.** El mapa admite hasta 100 × 100; el repintado del canvas y los paneles pesados están desacoplados y limitados.

## Arquitectura en una mirada

```text
main.html
└── Script/app/arranque.js
    └── Script/app/composicion.js
        ├── estado/          → almacén, acciones, historial, selectores
        ├── dominio/         → modelo, reglas puras y validación
        ├── interfaz/        → canvas, componentes y eventos
        ├── infraestructura/ → localStorage, archivos e imágenes
        ├── utilidades/      → geometría, ids, formato
        └── pruebas/         → pruebas de humo del dominio con Node
```

`Script/app/` separa el arranque, la composición, el autoguardado, la sincronización del fondo y los flujos de mapa, cuadrantes y fondo.

Pruebas de dominio:

```bash
node Script/pruebas/dominio.pruebas.mjs
```

Dirección permitida:

```text
app → interfaz, estado, infraestructura, dominio, utilidades
interfaz → estado, dominio, utilidades
estado → dominio, utilidades
infraestructura → dominio, utilidades
dominio → utilidades
utilidades → nada del proyecto
```

Reglas adicionales:

- `dominio` no toca DOM, canvas, `localStorage` ni APIs del navegador.
- `interfaz` no guarda archivos ni conoce `localStorage`; despacha acciones.
- `infraestructura` encapsula el navegador y no importa interfaz.
- `app` compone todo y es el único lugar donde se cruzan las capas.

## Flujo de estado

```text
evento de interfaz
→ acción (Script/estado/acciones/)
→ almacén (actualizarMapa / actualizarEditor)
→ documento inmutable + historial
→ suscriptores
→ repintado del canvas / actualización de paneles
```

- El historial guarda referencias a documentos inmutables. No se clona el mapa completo.
- Un trazo de pincel registra una sola entrada de historial.
- Los cambios de cámara, hover y previsualizaciones no forman parte del documento ni del historial.
- Los paneles pesados se actualizan con un pequeño retardo para no reconstruir el DOM en cada movimiento del pincel.

## Modelo resumido

- `mapa.terrenos`: array plano de `ancho × alto` identificadores de terreno (suelo de cada casilla).
- `mapa.casillasSpawn`: array plano de `ancho × alto` booleano; marca las casillas que tienen un spawn de cigüeña superpuesto encima de su terreno.
- `mapa.numerosCasillaSpawn`: array plano de `ancho × alto` con el número de casilla de cada spawn (`null` en el resto). El número de cuadrante se calcula por la posición del cuadrante en la lista.
- `mapa.cuadrantes`: rectángulos alineados con la cuadrícula, sin solapes y con cobertura completa para exportar.
- `mapa.cuadrante.numeroSpawn`: número de grupo editable manualmente. Las casillas con spawn heredan el número del cuadrante que las contiene.
- `mapa.fondo`: imagen de calco embebida como data URL, con opacidad, posición y escala en casillas.
- `mapa.esquema`: versión del formato; actualmente `3`.

Validación de exportación:

- No debe haber casillas sin cuadrante.
- No debe haber casillas cubiertas por más de un cuadrante.
- Las casillas de spawn (marcadas en `casillasSpawn`) deben estar dentro de un cuadrante. El spawn no sustituye el terreno: se pinta encima y la casilla conserva su suelo.
- Un cuadrante con casillas de spawn debería tener número de grupo (aviso, no bloqueo).
- Cada casilla de spawn dentro de un cuadrante debería tener número de casilla único en 1–999 (aviso, no bloqueo).

## Persistencia

- Sesión de trabajo: `localStorage['guerrilla-pantano:sesion']`.
- Biblioteca: índice `localStorage['guerrilla-pantano:plantillas']` y un registro por plantilla en `guerrilla-pantano:plantilla:<id>`.
- Exportación/importación: JSON individual compatible con el esquema actual.
- La imagen de fondo se reduce y embebe en la plantilla. La cuota típica de `localStorage` es limitada; si falla el guardado se avisa y se puede exportar el JSON.

## Fuera de alcance en esta fase

- Movimiento automático de cigüeñas.
- Spawn de vegetación durante la partida.
- Gestión de turnos o puntuaciones.
- Backend, cuentas de usuario o sincronización remota.
- Edición colaborativa.

## Criterio de terminado para futuras tareas

- El proyecto abre sin errores de consola con servidor local.
- Se mantiene la dirección de dependencias.
- Las reglas nuevas del dominio tienen funciones puras y se pueden probar sin navegador.
- La validación y los avisos de la plantilla siguen siendo comprensibles.
- La documentación afectada está actualizada.
- Se ha ejecutado la lista de `Documentación/pruebas-manuales.md`.
