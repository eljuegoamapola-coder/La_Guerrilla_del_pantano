# Agents.md — La Guerrilla del pantano

## Qué es este proyecto

Editor web de plantillas para el juego de mesa **La Guerrilla del pantano**. Permite crear una cuadrícula, pintar terrenos, dividir el mapa en cuadrantes, asignar números de grupo de spawn de cigüeña, usar el tablero escaneado como fondo de calco y guardar o exportar la plantilla en JSON.

Al abrir la raíz del proyecto aparece una pantalla de inicio (`index.html`) con dos opciones: **Crear mapa**, que entra en el editor, y **Jugar**, que abre el modo juego (`juego.html`).

El modo juego permite elegir un mapa (en modo solo lectura), preparar una partida de 2 a 8 jugadores indicando el nombre obligatorio de cada uno, ajustar la vista (intensidad del fondo, colores de los terrenos y elementos del mapa visibles u ocultos) y avanzar por estaciones y oleadas con apariciones de cigüeñas (cada una con su tipo sacado de un mazo de 16 cartas), movimiento común de las cigüeñas con previsualización, ranas de los jugadores con movimiento en orden de turno y vegetación inicial. Esta entrega cubre el editor de mapas y el modo juego limitado a **selección de mapa, estaciones, oleadas, apariciones y movimiento común de cigüeñas, ranas de los jugadores con movimiento por turnos, vegetación inicial y ajustes de vista**. Las reglas propias de cada tipo de cigüeña, el resto de fichas y turnos de jugadores, el efecto de la vegetación al interactuar y las interacciones con cigüeñas y vegetación quedan para fases posteriores.

## Cómo ejecutar

Desde la raíz del proyecto:

```bash
python3 -m http.server 8000
```

Abrir:

```text
http://localhost:8000/
```

La raíz sirve `index.html`, la pantalla de inicio con las opciones **Crear mapa** (abre el editor `main.html`) y **Jugar** (abre el modo juego `juego.html`). El editor también se puede abrir directamente en `http://localhost:8000/main.html`.

No abrir los HTML con `file://`: los módulos ES y la carga del ejemplo o del tablero necesitan un servidor HTTP. Cualquier servidor estático equivalente sirve.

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
index.html → Script/app/inicio.js
└── pantalla de inicio: Crear mapa (a main.html) y Jugar (a juego.html)
main.html → Script/app/arranque.js
└── Script/app/composicion.js
    ├── estado/          → almacén, acciones, historial, selectores
    ├── dominio/         → modelo, reglas puras y validación
    ├── interfaz/        → canvas, componentes y eventos
    ├── infraestructura/ → localStorage, archivos e imágenes
    ├── utilidades/      → geometría, ids, formato
    └── pruebas/         → pruebas de humo del dominio con Node
juego.html → Script/app/arranqueJuego.js
└── Script/app/composicionJuego.js
    ├── estado/almacenPartida.js
    ├── dominio/modelo/partida.js, dominio/reglas/partida.js y dominio/reglas/preferenciasVista.js
    ├── interfaz/        → lienzo compartido, navegación y componentes de juego
    └── infraestructura/ → biblioteca local, preferencias de vista y archivos JSON
```

`Script/app/` separa la pantalla de inicio, los arranques y composiciones del editor y del modo juego, el autoguardado, la sincronización del fondo y los flujos de mapa, cuadrantes y fondo. El lienzo (`Script/interfaz/lienzo/`) y la sincronización del fondo se comparten entre editor y modo juego.

Pruebas de dominio:

```bash
node Script/pruebas/dominio.pruebas.mjs
node Script/pruebas/partida.pruebas.mjs
node Script/pruebas/movimientoCiguena.pruebas.mjs
node Script/pruebas/movimientoRana.pruebas.mjs
node Script/pruebas/preferenciasVista.pruebas.mjs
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

Modelo del modo juego:

- `partida.mapa` es el documento elegido, en solo lectura: el modo juego nunca modifica ni autoguarda la plantilla.
- `partida.jugadores`: entero de 2 a 8. Los grupos de 2 a 5 jugadores comparten la tabla «menos de 5». Cada jugador tiene un nombre obligatorio de 1 a 24 caracteres.
- `partida.nombresJugadores`: lista de nombres (uno por jugador, en orden), recortados y limitados a 24 caracteres. La preparación pide un nombre por jugador antes de iniciar; se permiten nombres repetidos y se muestran en la sección «Jugadores» del panel. Viven solo en memoria y se conservan al avanzar oleadas.
- `partida.estacion` y `partida.oleada`: 3 oleadas por estación; el juego continúa más allá de la estación 4.
- `partida.ciguenas`: lista de `{id, x, y, sector, numeroCasilla, estacion, tipo, direccion, camino}`. Al aparecer, cada cigüeña ocupa una casilla de spawn libre de su sector; nunca hay dos en la misma casilla, aunque aparezcan en estaciones distintas. `tipo` es el id del tipo de cigüeña y `direccion` (`n`, `e`, `s`, `o`) es la dirección a la que mira, calculada con `calcularDireccionCiguena(mapa, x, y)` según el borde más cercano hacia dentro (empates: eje horizontal, izquierda antes que derecha; centro exacto: `n`), sin consumir azar; no cambia al moverse. `camino` es la lista ordenada de `{x, y}` del próximo movimiento (sin origen; la última es el destino) y se dibuja como previsualización con el color del tipo. Ver `dominio/constantes/tiposCiguena.js` y `dominio/reglas/movimientoCiguena.js`.
- `partida.mazoCiguena`: lista de ids de tipo de las cartas que quedan por robar en el mazo de cigüeñas (la primera es la superior). Al crear la partida se baraja un mazo de 16 cartas —Reproductora 5, Territorial 4, Hambrienta 3, Cazadora 2, Merodeadora 2— con el `aleatorio` inyectable. Cada `aparecerCiguena` roba la carta superior sin reemplazo y se la asigna como `tipo`; si la colocación falla no se roba carta. El mazo se agota con el máximo de 16 cigüeñas y con saturación de spawns las cartas sobrantes se quedan en el mazo. Catálogo, colores e imágenes: `Script/dominio/constantes/tiposCiguena.js` (Reproductora `#b9412f`, Territorial `#2f6fa3`, Hambrienta `#c98a12`, Cazadora `#7d4b9e`, Merodeadora `#5f6f7d`; cada tipo tiene su `imagen` en `Recurso/imagenes/Ciguenas/<Tipo>.png`, un triángulo que apunta al norte).
- `partida.ranas`: lista de `{id, jugador, x, y, sector}` con una rana por jugador colocada al iniciar la partida. El orden de aparición de los jugadores es aleatorio; cada rana elige un cuadrante al azar entre los que tienen algún nenúfar libre y un nenúfar libre al azar dentro de él (se permite un nenúfar con marcador de spawn; los nenúfares fuera de cuadrante se ignoran). Nunca hay dos ranas en el mismo nenúfar. Si no caben todas, se colocan las que caben y se avisa. `sector` es el cuadrante de la casilla actual de la rana (posición + 1) o `null` si está fuera de todo cuadrante; se recalcula al moverse.
- `partida.turnoJugador`: número de jugador (1–N) al que le toca mover su rana en la oleada actual, o `null` si ya han movido todos. Las ranas mueven en orden de número de jugador (1 → N), independientemente del orden aleatorio de aparición; los jugadores sin rana se saltan. Cada jugador mueve una vez por oleada: clic en su rana del mapa para seleccionarla y clic en la casilla destino, o en su propia casilla para pasar turno sin moverla. Cualquier casilla del mapa vale salvo las ocupadas por otra rana o por una cigüeña (la vegetación y cualquier terreno están permitidos; las interacciones quedan pendientes). Reglas puras en `Script/dominio/reglas/movimientoRana.js` (`moverRana`, `ranaDelTurno`, `comprobarTurnoRana`, `comprobarOleadaFinalizable`, `calcularSectorRana`). `crearPartida` inicia el turno en el primer jugador con rana y `finalizarOleada` lo reinicia en la oleada siguiente.
- `partida.vegetaciones`: lista de `{id, x, y, sector}` colocada una sola vez al iniciar la partida: 3 vegetaciones en cada sector impar y 4 en cada sector par, elegidas al azar sobre casillas de terreno `tierra` dentro del cuadrante sin marcador de spawn y sin repetir casilla. No modifica `partida.mapa`, no cambia con las oleadas y sus fichas (junto con el terreno `vegetacion`) bloquean el movimiento de las cigüeñas. El resto de efectos de la vegetación queda pendiente de reglas.
- Si no caben todas las vegetaciones de un sector, se colocan las que caben y se devuelve un aviso por sector. La preparación avisa si un sector no tiene tierras sin spawn suficientes.
- Tabla de cigüeñas que aparecen al inicio de las estaciones 1–4: 2–5 jugadores `4, 5, 3, 4`; 6 jugadores `5, 4, 4, 3`; 7 jugadores `6, 3, 3, 4`; 8 jugadores `7, 3, 4, 2`. Máximo total: 16. Desde la estación 5 no aparecen más.
- Sorteo por cigüeña: primero un sector (cuadrante) al azar entre los que tienen casillas de spawn libres; después una casilla de spawn libre al azar dentro de ese sector. Los sectores sin casillas libres quedan fuera del sorteo. El tipo sale de robar la carta superior de `partida.mazoCiguena`.
- En el mapa, cada cigüeña se dibuja con la imagen PNG de su tipo, recortada de márgenes transparentes al iniciar el modo juego (`app/sincronizacionImagenesCiguena.js` + `calcularRecorteTransparente` en `infraestructura/imagenes.js`), escalada sin deformar hasta llenar la celda en su lado mayor y rotada según `direccion` (0°, 90°, 180° o 270°); no lleva número encima. Si falta la imagen del tipo se usa una ficha circular de su color sin número; a zoom bajo se dibuja un punto del color del tipo.
- Cada vegetación se dibuja con la imagen única `Recurso/imagenes/Mapa/vegetacion.png` (lado mayor 512 px), recortada de márgenes transparentes al iniciar el modo juego (`app/sincronizacionImagenesVegetacion.js` + `calcularRecorteTransparente`), centrada, escalada sin deformar hasta llenar la celda en su lado mayor y sin rotación. Mientras carga o si falla se usa una ficha circular verde (`#3f8f4a`) sin número; a zoom bajo se dibuja un punto verde.
- En el panel, cada cigüeña muestra su número en una ficha del color de su tipo, y en la línea de datos el tipo y la dirección (`Mirando N/E/S/O`); la línea **Mazo restante** indica las cartas que quedan por tipo (o «agotado»), y la preparación resume la composición del mazo.
- Si no caben todas las cigüeñas de una estación, aparecen las que caben y se muestra un aviso.
- El botón **Finalizar oleada** solo está habilitado cuando `partida.turnoJugador === null` (todos los jugadores con rana han movido en la oleada; si no hay ranas, lo está desde el principio) y `finalizarOleada` rechaza la llamada con `{ok:false, error}` mientras falte algún turno. Al finalizar: primero mueven las cigüeñas según sus reglas comunes (`planificarCaminosCiguenas` calcula `camino`; `moverCiguenas` lo ejecuta), después avanza la oleada y, al terminar la tercera, abre la estación siguiente y sortea sus apariciones; el turno de las ranas vuelve al primer jugador con rana; por último recalcula los caminos. Reglas comunes de las cigüeñas: hasta 3 pasos en cruz intentando avanzar recta en `direccion`; obstáculos = terreno `vegetacion`, fichas de vegetación y otras cigüeñas; si delante está bloqueado bordea con un paso lateral por lado aleatorio (prueba el otro si también está bloqueado, y si ambos, se queda); presupuesto de 3 puntos de movimiento con agua profunda volable por zonas (paso entre dos casillas de agua profunda gratis; entrar y salir cuesta 1 cada uno, así que un lago de cualquier anchura se cruza con 2; si el turno acaba sobre agua, se desliza hasta la última casilla de agua de su rumbo y al siguiente sale y sigue); al salir por un borde reaparece por el opuesto en la misma fila/columna o en la casilla libre más cercana de ese borde. Visión de 3 casillas en los 8 lados documentada pero sin objetivos ni interacciones en esta fase.
- La partida no se guarda en el navegador; vive mientras la página está abierta.
- `estado.preferenciasVista` guarda overrides de solo vista para el modo juego: `fondoVisible` (`true`/`false`/`null`), `fondoIntensidad` (`0–1`/`null`), `coloresTerreno` (color `#rrggbb` por id de los 6 terrenos; ausente = catálogo) y `elementosVisibles` (solo `false` para ids ocultos de `Script/dominio/constantes/elementosMapa.js`: `cuadricula`, `sectores`, `campos_ciguenas`, `ciguenas`, `ranas`, `vegetacion`; ausente = visible). Ocultar un elemento es solo visual: no cambia el mapa, la partida ni el panel. Nunca modifican la plantilla ni afectan al editor; se persisten en `localStorage['guerrilla-pantano:preferencias-vista']`.

## Persistencia

- Sesión de trabajo: `localStorage['guerrilla-pantano:sesion']`.
- Biblioteca: índice `localStorage['guerrilla-pantano:plantillas']` y un registro por plantilla en `guerrilla-pantano:plantilla:<id>`.
- Preferencias de vista del modo juego: `localStorage['guerrilla-pantano:preferencias-vista']`.
- Exportación/importación: JSON individual compatible con el esquema actual.
- La imagen de fondo se reduce y embebe en la plantilla. La cuota típica de `localStorage` es limitada; si falla el guardado se avisa y se puede exportar el JSON.

## Fuera de alcance en esta fase

- Reglas propias de cada tipo de cigüeña (visión, objetivos, interacciones, combate...): el movimiento común y la previsualización ya están implementados, pero ninguna cigüeña persigue ni interactúa con ranas, nidos o vegetación.
- Resto de fichas y turnos de jugadores (el movimiento básico de las ranas ya existe, pero no hay interacciones con cigüeñas, vegetación ni otros jugadores).
- Efectos de la vegetación más allá de bloquear el paso de las cigüeñas (por ejemplo, si se destruye o retira al interactuar).
- Puntuaciones y resto de reglas de turno.
- Guardar o continuar partidas en el navegador.
- Backend, cuentas de usuario o sincronización remota.
- Edición colaborativa.

## Criterio de terminado para futuras tareas

- El proyecto abre sin errores de consola con servidor local.
- Se mantiene la dirección de dependencias.
- Las reglas nuevas del dominio tienen funciones puras y se pueden probar sin navegador.
- La validación y los avisos de la plantilla siguen siendo comprensibles.
- La documentación afectada está actualizada.
- Se ha ejecutado la lista de `Documentacion/pruebas/manuales.md`.
