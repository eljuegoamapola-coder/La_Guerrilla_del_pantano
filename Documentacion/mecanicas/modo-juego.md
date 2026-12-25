# Modo juego

## Alcance de esta fase

El modo juego implementado en `juego.html` cubre:

- elegir un mapa en modo solo lectura (biblioteca local, importación JSON o plantilla de ejemplo);
- preparar una partida de 2 a 8 jugadores indicando el nombre obligatorio de cada uno;
- ajustar la vista de la partida (visibilidad e intensidad del fondo, colores de los terrenos y elementos del mapa visibles);
- avanzar por estaciones y oleadas;
- sortear y colocar cigüeñas al inicio de cada estación, con su tipo sacado de un mazo de 16 cartas barajado al empezar;
- mover las cigüeñas al finalizar cada oleada según sus reglas comunes, con previsualización del próximo movimiento;
- colocar una rana por jugador sobre nenúfares al empezar la partida y moverlas en orden de turno de los jugadores;
- habilitar **Finalizar oleada** solo cuando todas las ranas han movido en la oleada;
- colocar la vegetación inicial al empezar la partida.

Quedan fuera de esta fase, a la espera de reglas o decisiones posteriores: la visión y las interacciones propias de cada tipo de cigüeña (objetivos, combates, etc.), las interacciones de las ranas con cigüeñas, vegetación o entre jugadores, el resto de fichas y turnos, las puntuaciones y guardar o continuar partidas. Mientras falte algún turno de rana, **Finalizar oleada** está deshabilitado; cuando todas las ranas han movido, al pulsarlo se mueven las cigüeñas, avanza la oleada y el turno de las ranas vuelve al primer jugador. Las ranas se colocan una sola vez al iniciar la partida y la vegetación colocada es, además de obstáculo para las cigüeñas, solo visual.

## Flujo de pantallas

El modo juego tiene tres pasos en la misma página. El paso activo se controla con el estado en memoria (`fase: 'mapa' | 'preparacion' | 'partida'`).

### 1. Elegir mapa

- Muestra la biblioteca local de plantillas guardadas desde el editor. Cada fila muestra nombre, dimensiones y fecha de actualización, y solo ofrece el botón **Jugar**; no permite editar ni eliminar.
- Si no hay plantillas, explica que se puede importar un JSON o cargar el ejemplo.
- **Cargar ejemplo** usa `Recurso/plantillas/ejemplo-16x16.json`.
- **Importar JSON** abre el selector de archivos y valida el documento con la misma deserialización que el editor. Un archivo inválido muestra un error.
- Al elegir una plantilla se pasa a **Preparar partida**.
- El aviso de la pantalla recuerda que el mapa se abre en modo solo lectura.

### 2. Preparar partida

Muestra:

- nombre y dimensiones del mapa;
- **Sectores con spawn**: número de cuadrantes que contienen al menos una casilla de spawn respecto al total de cuadrantes del mapa;
- **Casillas de spawn**: total de casillas de spawn situadas dentro de algún cuadrante;
- **Máximo de cigüeñas**: 16;
- **Vegetación al inicio**: total de vegetaciones que aparecerán al empezar la partida (3 por sector impar y 4 por sector par);
- **Nenúfares**: total de nenúfares dentro de cuadrantes (sitios disponibles para las ranas);
- avisos de validación de la plantilla y avisos propios del modo juego;
- selector de **número de jugadores** de 2 a 8 (valor inicial: 4);
- un campo de texto **Nombres de jugadores** por cada jugador (`Jugador 1`, `Jugador 2`...), vacío al empezar y de 24 caracteres como máximo;
- tabla de cigüeñas por estación para el número de jugadores elegido;
- resumen **Mazo de cigüeñas · 16 cartas** con un punto del color de cada tipo, su nombre y cuántas cartas hay (Reproductora × 5, Territorial × 4, Hambrienta × 3, Cazadora × 2, Merodeadora × 2) y una ayuda que explica el robo sin reemplazo;
- botones **Volver a elegir mapa** (vuelve al paso 1 sin confirmación) y **Empezar partida**.

**Empezar partida** exige que todos los campos visibles tengan nombre. Si falta alguno, no inicia la partida: muestra un aviso en la propia tarjeta («Escribe el nombre del jugador N antes de empezar la partida.») y lleva el foco al primer campo vacío. Al escribir en cualquier campo o cambiar el número de jugadores, el aviso desaparece.

Avisos propios del modo juego, además de los errores y advertencias de `evaluarMapa`:

- Si no hay ninguna casilla de spawn dentro de un cuadrante, avisa de que no aparecerá ninguna cigüeña.
- Si hay entre 1 y 15 casillas de spawn dentro de cuadrantes, indica cuántas cigüeñas caben como máximo y recuerda que la tabla completa llega a 16.
- Si el mapa no tiene cuadrantes, avisa de que no aparecerá ninguna rana y de que no aparecerá ninguna vegetación.
- Si no hay nenúfares dentro de cuadrantes, avisa de que no aparecerá ninguna rana.
- Si hay algún nenúfar pero menos de 8, indica cuántas ranas caben como máximo y que con más jugadores algunas no aparecerán.
- Por cada sector sin casillas de tierra libres (tierra sin marcador de spawn) avisa de que no aparecerá vegetación en él; si tiene menos de las previstas (3 en impares, 4 en pares), indica cuántas permite.
- Si no hay errores ni avisos, muestra un mensaje de confirmación de que el mapa tiene casillas de spawn y de tierra suficientes.

La tabla de apariciones se actualiza al cambiar el número de jugadores, pero todavía no se crea ninguna cigüeña hasta pulsar **Empezar partida**. Los campos de nombre se reconstruyen al cambiar el número de jugadores conservando lo ya escrito en cada posición: si se pasa de 6 a 2 y después se vuelve a 6, los nombres de los jugadores 3 a 6 siguen ahí. Los nombres escritos también se conservan al usar **Volver a elegir mapa** y cargar otro mapa mientras la página siga abierta.

La ayuda de la preparación resume la regla de las ranas: al empezar la partida aparece una rana por jugador, cada una en un nenúfar de un cuadrante al azar sin repetir nenúfar; cada oleada los jugadores mueven su rana en orden de jugador (1 → N) a cualquier casilla libre de otras ranas y cigüeñas, y moverla a su propia casilla pasa turno.

### 3. Partida

- Lienzo con el mapa en solo lectura, las cigüeñas y las ranas colocadas. El mapa no se edita: el clic sin arrastre sobre una casilla sirve para seleccionar y mover la rana del turno.
- Controles de vista: botones `−`, `+`, porcentaje de zoom, **Encajar** y **⚙ Ajustes**; rueda del ratón para zoom en el cursor, arrastrar para desplazar y doble clic para encajar.
- Panel lateral con:
  - nombre del mapa y subtítulo `ancho × alto casillas · N jugadores`;
  - sección **Jugadores** con su contador y la lista numerada de nombres (1, 2, 3...); cada fila indica el estado del jugador en la ronda de ranas (`Mueve ahora`, `Ya ha movido`, `En espera` o `Sin rana`), con la fila del turno resaltada;
  - **Estación** actual y **Oleada** en formato `oleada / 3`;
  - resumen `Cigüeñas en el mapa: N / 16 · Ranas: K / J · Vegetación: M`;
  - indicador **Turno de las ranas** con el jugador al que le toca mover (`Turno de las ranas: mueve el jugador N · Nombre.`), `Todas las ranas han movido en esta oleada.` o `No hay ranas en el mapa: puedes finalizar la oleada.`;
  - botón **Finalizar oleada**, habilitado solo cuando todas las ranas han movido en la oleada (o no hay ranas);
  - sección **Cigüeñas en el mapa** con su contador, la línea **Mazo restante** con las cartas que quedan por tipo (o «agotado») y la lista de cigüeñas;
  - ayuda que explica que cada jugador mueve su rana una vez por oleada en orden de jugador (1 → N), que se selecciona su rana y luego la casilla destino (o su propia casilla para pasar turno), que al completar la ronda se habilita **Finalizar oleada** y que al pulsarlo se mueven las cigüeñas y al terminar la oleada 3 empieza la estación siguiente con sus apariciones;
  - sección **Ranas en el mapa** con su contador `K / J` y la lista en orden de aparición, con el número del jugador y su nombre en negrita y su sector actual (`Sector N` o `Sin sector`); la fila de la rana del turno se resalta y añade `Mueve ahora`;
  - lista numerada de cigüeñas con `Tipo · Sector N · Casilla M · Estación E` (o `Casilla ?` si la casilla no tiene número); la ficha numerada de cada fila lleva el color de su tipo;
  - sección **Vegetación en el mapa** con su contador y la lista numerada de vegetaciones con `Sector N`;
  - botón **Elegir otro mapa**.
- Al pulsar **Elegir otro mapa** durante una partida se pide confirmación con el diálogo **Abandonar la partida**: «Se perderá el progreso de la partida actual. El mapa guardado no se modifica.», con las opciones **Seguir jugando** y **Abandonar**. Si se confirma, se vuelve a **Elegir mapa** y se limpia el estado de la partida.

El título del documento cambia según el paso: `La Guerrilla del pantano · Jugar`, `<mapa> · Preparar partida · La Guerrilla del pantano` o `<mapa> · Jugar · La Guerrilla del pantano`.

## Mapa de solo lectura

- El modo juego no ofrece herramientas de edición ni eliminación de plantillas.
- El documento elegido se usa como `partida.mapa` y nunca se modifica: las reglas de la partida crean objetos nuevos y no tocan `mapa.terrenos`, `mapa.cuadrantes`, `mapa.casillasSpawn`, etc.
- No se autoguarda la sesión del editor ni se guardan cambios en la biblioteca. Importar o cargar el ejemplo solo afecta al estado en memoria del modo juego.
- La partida tampoco se guarda: recargar `juego.html` o volver a la pantalla de inicio pierde el progreso y deja el modo juego en **Elegir mapa**. Las preferencias de vista sí se conservan entre sesiones en su propia clave local, sin afectar a la plantilla ni al editor.

## Jugadores y tabla de apariciones

- Se admiten enteros de **2 a 8 jugadores**.
- Cada jugador tiene un **nombre obligatorio** de 1 a 24 caracteres. Los nombres se recortan de espacios al empezar la partida, pueden repetirse y se guardan en `partida.nombresJugadores` en el mismo orden que los jugadores. El dominio (`crearPartida` / `validarNombresJugadores`) rechaza la partida si falta la lista, si no hay un nombre por jugador o si alguno está vacío.
- Los nombres se muestran en la sección **Jugadores** del panel durante la partida y se conservan al avanzar oleadas y estaciones. Viven solo en memoria, igual que el resto de la partida: al recargar `juego.html` se pierden.
- Al iniciar la partida cada jugador recibe una **rana** (ver «Aparición de ranas»); las ranas usan el número de jugador (1–N) y su nombre del panel.
- Los grupos de **2 a 5 jugadores** comparten la misma tabla (`hasta5` en el código).
- Cada partida completa suma **16 cigüeñas**, el máximo total en el mapa.

| Jugadores | Estación 1 | Estación 2 | Estación 3 | Estación 4 | Total |
|---|---:|---:|---:|---:|---:|
| 2–5 | 4 | 5 | 3 | 4 | 16 |
| 6 | 5 | 4 | 4 | 3 | 16 |
| 7 | 6 | 3 | 3 | 4 | 16 |
| 8 | 7 | 3 | 4 | 2 | 16 |

Las cigüeñas aparecen únicamente al inicio de las estaciones 1 a 4. A partir de la estación 5 no aparecen más cigüeñas, pero las estaciones y oleadas siguen avanzando.

## Estaciones y oleadas

- La partida empieza en **estación 1, oleada 1**, y sortea las cigüeñas de la estación 1.
- Cada estación tiene **3 oleadas**.
- **Finalizar oleada**:
  - solo está habilitado cuando todas las ranas de los jugadores con rana han movido en la oleada (`partida.turnoJugador === null`); si no hay ranas en el mapa, está habilitado desde el principio;
  - primero todas las cigüeñas ejecutan el movimiento que marca su previsualización;
  - si la oleada actual es menor que 3, avanza a la oleada siguiente;
  - si la oleada actual es 3, pasa a la estación siguiente en la oleada 1 y sortea las cigüeñas que correspondan a la nueva estación (ninguna a partir de la 5);
  - el turno de las ranas vuelve al primer jugador con rana para la nueva oleada;
  - al final recalcula los caminos de la siguiente previsualización.
- `finalizarOleada` (dominio) aplica la misma condición: mientras falte algún turno devuelve `{ ok: false, error }` sin mover cigüeñas ni avanzar la oleada.
- Al iniciar la partida o empezar una estación nueva se muestran notificaciones informativas o de aviso según las cigüeñas colocadas, por ejemplo «Empieza la estación 2: aparecen 4 cigüeñas.» o «Empieza la estación 5. No aparecen cigüeñas.».

## Aparición de cigüeñas

### Sectores y casillas consideradas

- Un **sector** es un cuadrante del mapa. Su número es la posición del cuadrante en `mapa.cuadrantes` más uno (1, 2, 3...).
- Solo se consideran las casillas marcadas en `mapa.casillasSpawn` que están dentro de algún cuadrante.
- Los cuadrantes sin casillas de spawn no entran en el sorteo. Las casillas de spawn fuera de cualquier cuadrante se ignoran.

### Sorteo paso a paso

Las cigüeñas de una estación se colocan de una en una:

0. Antes de la primera cigüeña de la partida, el mazo ya está barajado (ver «Mazo de cigüeñas») y cada aparición roba su carta superior.
1. Se calculan los sectores que todavía tienen alguna casilla de spawn libre (sin ninguna cigüeña).
2. Se elige un sector al azar con el mismo peso entre todos los sectores con casillas libres.
3. Dentro del sector elegido se elige una casilla de spawn libre al azar.
4. Se roba la carta superior del mazo: su tipo se guarda en la cigüeña y la carta sale del mazo.
5. Se crea la cigüeña en esa casilla con el sector, el número de casilla (`numeroCasilla`), la estación actual, el tipo robado y la dirección calculada a partir de la casilla (ver «Dirección e imágenes de las cigüeñas»).
6. Se repite para la siguiente cigüeña, de modo que la casilla recién ocupada ya no está libre y la siguiente cigüeña roba la carta que ahora queda arriba.

Consecuencias:

- Varias cigüeñas pueden aparecer en el mismo sector o en la misma estación.
- Nunca hay dos cigüeñas en la misma casilla, aunque hayan aparecido en estaciones distintas.
- Un sector deja de participar en el sorteo cuando se queda sin casillas libres.
- El orden en que aparecen determina su número en la lista y en el token del mapa (1, 2, 3...).

### Saturación, avisos y máximo

- Si no caben todas las cigüeñas programadas para una estación, aparecen las que caben y se devuelve un aviso:
  - si no aparece ninguna: «No quedan casillas de spawn libres para las cigüeñas de la estación N.»;
  - si aparecen algunas: «Solo han aparecido X de Y cigüeñas en la estación N: no quedan casillas de spawn libres.».
- `aparecerCiguena` comprueba también el máximo de 16 cigüeñas y que queden cartas en el mazo; si falla la colocación (máximo, mazo agotado o sin casillas libres) no se roba ninguna carta. La tabla completa suma 16, igual que el mazo, y no hay apariciones desde la estación 5.
- Con saturación de spawns, las cartas que no se roban se quedan en `partida.mazoCiguena` y no se produce ningún error adicional.
- La plantilla de ejemplo `ejemplo-16x16.json` tiene 8 casillas de spawn (2 por sector), por lo que permite colocar como máximo 8 cigüeñas: con 4 jugadores aparecen 4 en la estación 1 y solo 4 de las 5 previstas en la estación 2, con el aviso correspondiente.

### Azar y reproducibilidad

- Las reglas de `Script/dominio/reglas/partida.js` reciben una función `aleatorio` inyectable; en producción usan `Math.random`.
- `Script/utilidades/aleatorio.js` ofrece `crearAleatorio(semilla)`, un generador pseudoaleatorio determinista (estilo mulberry32) que devuelve valores en `[0, 1)`. Las pruebas lo usan para obtener siempre la misma colocación con la misma semilla.
- El índice aleatorio normaliza el valor recibido al intervalo `[0, 1)` antes de multiplicarlo por la longitud de la lista, de modo que un valor fuera de rango o no numérico no rompe el sorteo.

## Mazo de cigüeñas

### Composición y barajado

- Cada partida usa un **mazo de 16 cartas**, una por cada cigüeña posible según la tabla de apariciones (que siempre suma 16). Los tipos y colores están en `Script/dominio/constantes/tiposCiguena.js`:

| Tipo | Cartas | Color de ficha |
|---|---:|---|
| Reproductora | 5 | `#b9412f` rojo |
| Territorial | 4 | `#2f6fa3` azul |
| Hambrienta | 3 | `#c98a12` ámbar |
| Cazadora | 2 | `#7d4b9e` violeta |
| Merodeadora | 2 | `#5f6f7d` pizarra |

- Al crear la partida (antes de las ranas, la vegetación y las cigüeñas de la estación 1) se construye la lista de las 16 cartas y se **baraja una sola vez** con el `aleatorio` inyectable (Fisher–Yates, la misma `barajar` que usan las ranas). El resultado se guarda en `partida.mazoCiguena` como lista de ids de tipo; la primera posición es la carta superior.
- Cada vez que aparece una cigüeña se **roba la carta superior y no se repone** (sin reemplazo): la cigüeña recibe ese `tipo` y la carta desaparece del mazo. El robo en sí no consume números aleatorios; solo el barajado inicial.
- Consecuencias del mazo real frente a un sorteo ponderado con reemplazo:
  - nunca pueden aparecer más cigüeñas de un tipo que cartas hay de ese tipo;
  - las probabilidades cambian conforme caen cartas (si ya han salido las 2 merodeadoras, no puede volver a salir ninguna);
  - una partida completa sin saturación reparte exactamente las 16 cartas y deja el mazo vacío;
  - si el mapa se satura y no caben todas las cigüeñas, las cartas sobrantes permanecen en `partida.mazoCiguena`.
- El tipo se asigna después de comprobar que la colocación es posible: un fallo por máximo, mazo agotado o falta de casillas no gasta cartas.
- Un tipo desconocido en el modelo se normaliza a `reproductora` (`TIPO_CIGUENA_POR_DEFECTO`); el dibujo y el panel usan ese mismo color de respaldo.

### Presentación del tipo

- En el mapa, cada cigüeña se dibuja con la imagen PNG de su tipo (`Recurso/imagenes/Ciguenas/<Tipo>.png`), sin número encima (el número sigue en la lista del panel).
- En el panel, la ficha numerada de cada fila usa el color de su tipo y la línea de datos empieza por el nombre del tipo y su dirección (`Territorial · Mirando E · Sector 2 · Casilla 5 · Estación 1`).
- La línea **Mazo restante** de la sección de cigüeñas resume cuántas cartas quedan de cada tipo; cuando no queda ninguna muestra «agotado».
- La preparación muestra la composición completa del mazo antes de empezar.
- El efecto propio de cada tipo (movimiento, combate, etc.) no está definido en esta fase: por ahora el tipo identifica la carta robada, su presentación y el color de la previsualización de movimiento.

### Dirección e imágenes de las cigüeñas

- Al aparecer, cada cigüeña mira **hacia dentro del mapa**, en contra del borde más cercano de su casilla: cerca del borde izquierdo mira al **este** (`e`), del derecho al **oeste** (`o`), del superior al **sur** (`s`) y del inferior al **norte** (`n`). Por ejemplo, una cigüeña del lado izquierdo mira hacia la derecha.
- En los empates gana el eje horizontal y, dentro de él, la izquierda antes que la derecha; después el vertical, arriba antes que abajo. Así, en la esquina superior izquierda (empatan borde izquierdo y superior) mira al este, y en la inferior derecha mira al oeste.
- Cuando las cuatro distancias al borde son iguales (centro exacto de un mapa impar o mapa de 1×1) mira al norte.
- La dirección se guarda en `partida.ciguenas[i].direccion` (`n`, `e`, `s`, `o`), es válida también como estado para el futuro movimiento y **no consume números aleatorios**: se calcula con `calcularDireccionCiguena(mapa, x, y)` a partir de la casilla de spawn.
- Las imágenes de tipo son triángulos que apuntan al norte y tienen el dibujo de la cigüeña dentro; las cinco miden 500×500 con márgenes transparentes (~9–15 % por lado, contenido visible de 357×485 px).
- Al iniciar el modo juego, `Script/app/sincronizacionImagenesCiguena.js` carga las cinco imágenes con `cargarImagen` y calcula en un canvas oculto su **recorte automático de márgenes transparentes** (`calcularRecorteTransparente` en `Script/infraestructura/imagenes.js`). El renderizador recibe `{ tipo → { imagen, recorte } }` mediante `establecerImagenesCiguena`.
- Al dibujar cada cigüeña se toma solo su contenido recortado, se centra en la celda y se **escala sin deformar hasta ocupar la celda en su lado mayor**: 357×485 → 23,6×32 px en celda base de 32 px. Como solo se usa rotación de 90° según la dirección (`n` 0°, `e` 90°, `s` 180°, `o` 270°), la imagen nunca sobresale de la celda.
- Si una imagen no se puede cargar, se avisa y ese tipo se dibuja con una ficha circular de su color (sin número). Mientras terminan de cargarse las imágenes se usan también esas fichas de respaldo.
- A zoom bajo (celda en pantalla menor de 13 px) se dibuja solo un punto del color del tipo.

## Movimiento de las cigüeñas

Reglas **comunes** a todas las cigüeñas en esta fase (las reglas específicas de cada tipo podrán pisarlas más adelante). Viven en `Script/dominio/reglas/movimientoCiguena.js`.

### Visión (documentada, sin efecto aún)

- La visión es octogonal: alcanza **3 casillas en los 8 lados** (un cuadrado de 7×7 alrededor de la cigüeña, diagonales incluidas).
- En esta fase **no hay objetivos ni interacciones**: no hay nada hacia lo que dirigirse y ninguna cigüeña se detiene a interactuar. La visión queda fijada como base para las reglas de cada tipo.

### Turno y movimiento

- Al pulsar **Finalizar oleada** (cuando la ronda de ranas está completa) se mueven todas las cigüeñas, **por orden de aparición**: cada una planifica y ejecuta su camino con las anteriores ya en su destino y las posteriores aún en su casilla actual.
- Cada cigüeña da hasta **3 pasos** en cruz (norte, sur, este u oeste) y, si no está bloqueada, gasta los 3.
- Cada paso intenta avanzar **recta** en su dirección de vuelo (`direccion`); la dirección **no cambia** al bordear: si se aparta, retoma su rumbo en el siguiente paso.
- **Obstáculos** (no se pueden pisar ni atravesar): las casillas de terreno **Vegetación**, las **fichas de vegetación** colocadas al iniciar la partida y las casillas ocupadas por **otras cigüeñas** (dos cigüeñas nunca comparten casilla).
- Si la casilla de delante está bloqueada, la cigüeña intenta un paso **lateral** por un lado **aleatorio** (izquierda o derecha respecto a su rumbo); si ese lado también está bloqueado, prueba el otro; si ambos lo están, se queda quieta y termina su turno. El lado se elige con el mismo `aleatorio` inyectable que el resto del dominio.
- El resto de terrenos (tierra, agua poco profunda, nenúfar y nidos de huevos) son transitables con coste normal de 1 paso. Ranas y nidos se sobrevuelan sin detenerse.
- **Agua profunda**: se vuela **por zonas**, no casilla por casilla. Entrar cuesta **1 punto** y salir cuesta **1 punto**; los pasos entre dos casillas de agua profunda contiguas son **gratis**, así que un lago de cualquier anchura se cruza con **2 puntos** (1 entrar + 1 salir). En casillas aisladas el resultado es el mismo que entrar y salir. Si el turno acaba sobre agua profunda (por ejemplo, al entrar con el último punto), la cigüeña se desliza gratis hasta la última casilla de agua de su rumbo —junto a la orilla lejana— y al siguiente turno sale (1 punto) y **sigue moviéndose** con los puntos restantes. El salto de un borde del mapa sigue la misma regla de coste, y como tope de seguridad en líneas enteras de agua no se sobrevuelan más casillas que la longitud de la línea.
- **Bordes del mapa**: si un paso sale por un borde, la cigüeña reaparece por el **borde contrario** en la misma fila o columna (cuesta 1 paso). Si esa casilla está bloqueada, reaparece en la **casilla libre más cercana de ese borde**, alternando hacia un lado y hacia el otro desde la posición equivalente. Si todo el borde está bloqueado, el paso se trata como bloqueado y bordea.
- **Previsualización**: cada cigüeña guarda en `ciguena.camino` las casillas de su próximo movimiento (sin el origen y con el destino como última casilla). El mapa oscurece cada una de esas casillas con el **color de su tipo** en transparencia (el destino, con el borde más marcado); a zoom muy bajo se dibuja un punto del color en el destino. La previsualización se calcula al crear la partida, tras cada aparición y al finalizar cada oleada, y se ejecuta tal cual al pulsar **Finalizar oleada**, así que lo que se ve coincide siempre con lo que harán. Se oculta con la casilla **Cigüeñas** de Ajustes → Elementos del mapa.
- La previsualización y el movimiento son deterministas con el mismo `aleatorio` inyectable; en el navegador usan el azar normal.

## Movimiento de las ranas

Reglas en `Script/dominio/reglas/movimientoRana.js`. En esta fase el movimiento es básico: las ranas pueden ir a cualquier casilla permitida, sin contar pasos ni terreno.

### Turno y orden

- Las ranas mueven **en orden de número de jugador** (1 → 2 → … → N), en cada oleada, independientemente del orden aleatorio en que aparecieron.
- `partida.turnoJugador` guarda el número del jugador al que le toca mover, o `null` cuando todos los jugadores con rana ya han movido en la oleada.
- Los jugadores **sin rana** (por saturación de nenúfares al aparecer) se saltan: el turno pasa al siguiente jugador con rana. Si nadie tiene rana, `turnoJugador` es `null` desde el inicio.
- `crearPartida` deja el turno en el primer jugador con rana. Al finalizar una oleada, `finalizarOleada` lo reinicia en el primer jugador con rana para la oleada siguiente.

### Cómo se mueve

- **Seleccionar:** clic (sin arrastrar) sobre la casilla de la rana del turno. La rana se resalta con un aro sólido blanco y turquesa y se informa de la selección. Solo se puede seleccionar la rana del turno: pulsar la rana de otro jugador muestra el aviso de que no es su turno.
- **Mover:** con la rana seleccionada, clic en una casilla destino. La rana se coloca allí, se deselecciona y el turno avanza al siguiente jugador con rana.
- **Pasar turno:** clic en la propia casilla de la rana seleccionada. La rana no se desplaza (la lista de ranas se comparte sin cambios) y el turno avanza.
- **Cancelar selección:** `Esc` o, si se pulsa una casilla no válida, el aviso correspondiente mantiene la rana seleccionada para probar otra casilla.
- El arrastre sobre el lienzo sigue desplazando la vista y la rueda sigue haciendo zoom: un arrastre nunca se interpreta como clic. Un clic consumido por la interacción de ranas no dispara el encaje por doble clic.
- La rana del turno se marca en el mapa con un aro discontinuo turquesa claro; ambos resaltados son solo de interfaz (no forman parte de la partida) y se ocultan con **Ranas** en Ajustes → Elementos del mapa.

### Destinos permitidos

- La rana puede moverse a **cualquier casilla del mapa** (cualquier terreno, incluida vegetación, agua o nenúfares), con estas únicas restricciones en esta fase:
  - no puede ir a una casilla ocupada por **otra rana**;
  - no puede ir a una casilla ocupada por una **cigüeña**.
- Si el destino está fuera del mapa, ocupado por otra rana o por una cigüeña, `moverRana` devuelve `{ ok: false, error }` y la partida no cambia.
- Las cigüeñas pueden sobrevolar y terminar su movimiento sobre la casilla de una rana (se sobrevuelan sin detenerse); la restricción por cigüeñas se comprueba solo al mover la rana. Las interacciones entre ranas, cigüeñas y vegetación quedan para fases posteriores.

### Sector y modelo

- Al moverse, `rana.sector` se recalcula con la casilla destino: la posición del cuadrante que la cubre más uno, o `null` si queda fuera de todo cuadrante (el panel muestra `Sin sector`).
- `moverRana(partida, jugador, x, y)` valida que sea el turno de ese jugador y que tenga rana, aplica el movimiento (o el paso de turno) y devuelve una partida nueva con la lista de ranas actualizada y el turno avanzado; no muta la partida recibida ni `partida.mapa`.
- Mover la rana es una acción de la partida en memoria (`almacenPartida`), igual que finalizar oleada: no hay historial ni autoguardado.

## Aparición de ranas

### Regla y momento

- Las ranas aparecen **una sola vez, al iniciar la partida**, antes de la vegetación y de las cigüeñas de la estación 1. Se colocan **tantas ranas como jugadores** (una por jugador) y se conservan al avanzar oleadas y estaciones; después pueden moverse en su turno como se describe en «Movimiento de las ranas».
- Cada rana se guarda en `partida.ranas` como `{ id, jugador, x, y, sector }`, donde `jugador` es el número de jugador (1–N, posición en `partida.nombresJugadores`) y `sector` es el cuadrante de su casilla actual (o `null` fuera de todo cuadrante).
- Solo se usan **casillas de terreno `nenufar`** dentro de algún cuadrante. Los nenúfares fuera de cualquier cuadrante se ignoran. Un nenúfar con marcador de spawn de cigüeña **sí** puede recibir una rana.
- **Nunca hay dos ranas en el mismo nenúfar**, aunque sí pueden aparecer dos ranas en el mismo cuadrante si tiene nenúfares distintos.

### Sorteo paso a paso

1. Se parte de los jugadores que todavía no tienen rana (en la primera llamada, todos).
2. Se **baraja el orden de esos jugadores** con el `aleatorio` inyectable (Fisher–Yates); ese orden determina el orden de la lista de ranas y quién se queda sin rana si no caben todas.
3. Para cada jugador en ese orden:
   - se calculan los sectores (cuadrantes) que todavía tienen al menos un nenúfar libre (sin ninguna rana);
   - se elige un sector al azar con el mismo peso entre todos los que tienen nenúfares libres;
   - dentro del sector elegido se elige un nenúfar libre al azar (si hay dos, uno de los dos);
   - se crea la rana en esa casilla con su jugador y sector.
4. La casilla queda ocupada y no puede volver a usarse en las siguientes ranas.

Consecuencias:

- Un cuadrante sin nenúfares nunca recibe ranas; si el mapa tiene cuadrantes con distinto número de nenúfares, cada rana elige primero cuadrante (uniforme entre los que tienen sitio) y después nenúfar.
- El orden de la lista del panel y el orden de aparición no tienen por qué coincidir con el orden de los jugadores: es una permutación aleatoria de ellos.
- El número que se dibuja en la ficha de cada rana es siempre el número de jugador, no su posición en la lista de aparición.

### Saturación y avisos

- Si no caben todas las ranas porque faltan nenúfares libres, se colocan las que caben y `crearPartida` devuelve un aviso en `avisosRanas`:
  - si no aparece ninguna: «No hay nenúfares libres: no aparece ninguna rana.»;
  - si aparecen algunas: «Solo aparecen X de Y ranas: no hay más nenúfares libres.».
- `aparecerRanas` es idempotente: los jugadores que ya tienen rana no reciben otra y no se añaden ni duplican ranas.
- En la plantilla de ejemplo hay 8 nenúfares dentro de cuadrantes (4 en el cuadrante A, 1 en el B, 0 en el C y 3 en el D), así que caben todas las ranas para cualquier número de jugadores de 2 a 8.

### Azar y reproducibilidad

Las ranas usan la misma función `aleatorio` inyectable y el mismo `crearAleatorio(semilla)` que las cigüeñas y la vegetación; la misma semilla produce el mismo orden de jugadores y la misma colocación.

## Aparición de vegetación

### Regla y momento

- La vegetación aparece **una sola vez, al iniciar la partida**, junto al sorteo de cigüeñas de la estación 1. Al avanzar oleadas o empezar estaciones nuevas no aparecen más vegetaciones.
- Cada sector recibe una cuota fija: **3 vegetaciones en los sectores impares** (1, 3, 5...) y **4 en los sectores pares** (2, 4, 6...).
- Solo se usan **casillas de terreno `tierra`** dentro del cuadrante, que **no tengan marcador de spawn de cigüeña** y que no estén ya ocupadas por otra vegetación. La vegetación nunca pisa una casilla de spawn.
- El sorteo es aleatorio dentro de cada sector, sin repetir casillas, y usa el mismo `aleatorio` inyectable que las cigüeñas (reproducible con semilla en las pruebas).
- La vegetación es **solo visual** en esta fase: la casilla sigue siendo tierra en la plantilla y no modifica `partida.mapa`.
- Con 4 cuadrantes (como la plantilla de ejemplo), aparecen 3 + 4 + 3 + 4 = **14 vegetaciones**. En la plantilla de ejemplo cada sector tiene entre 34 y 48 casillas de tierra sin spawn, así que caben todas.

### Saturación y avisos

- Si un sector no tiene casillas de tierra libres suficientes para su cuota, se colocan las que caben y se devuelve un aviso por sector:
  - si no aparece ninguna: «El sector N no tiene casillas de tierra libres: no aparecerá vegetación.»;
  - si aparecen algunas: «Solo se colocan X de Y vegetaciones en el sector N: no hay más casillas de tierra libres.».
- `aparecerVegetaciones` es idempotente respecto a la cuota: si se llama de nuevo sobre una partida que ya tiene su vegetación, no añade más. `crearPartida` devuelve `avisosVegetacion` (lista de avisos por sector, vacía si todo cabe).
- Al empezar la partida se notifica «Aparecen N vegetaciones: 3 por sector impar y 4 por sector par.» o, si hay avisos, uno por sector; si el mapa no tiene cuadrantes se avisa de que no aparecerá ninguna.

### Azar y reproducibilidad

La vegetación usa la misma función `aleatorio` inyectable y el mismo `crearAleatorio(semilla)` que las cigüeñas (ver «Azar y reproducibilidad» en la sección de cigüeñas), por lo que las pruebas obtienen siempre la misma colocación con la misma semilla.

### Dibujo de la vegetación

- Todas las vegetaciones usan una **única imagen**: `Recurso/imagenes/Mapa/vegetacion.png` (2046×1928 original reducida a 512×482, 270 KB, con transparencia en las esquinas). No hay tipos de vegetación ni dirección.
- Al iniciar el modo juego, `Script/app/sincronizacionImagenesVegetacion.js` carga la imagen con `cargarImagen` y calcula en un canvas oculto su **recorte automático de márgenes transparentes** (`calcularRecorteTransparente` en `Script/infraestructura/imagenes.js`). El renderizador recibe `{ imagen, recorte }` mediante `establecerImagenVegetacion`.
- Al dibujar cada vegetación se toma solo su contenido recortado, se centra en la celda y se **escala sin deformar hasta llenar la celda en su lado mayor**, sin rotación (mismo encaje que las cigüeñas, pero sin girar). Al ser casi cuadrada y sin márgenes amplios, la imagen cubre prácticamente toda la casilla de tierra.
- Mientras la imagen no está lista o si falla, se dibuja una **ficha circular verde (`#3f8f4a`) sin número** como respaldo; si la carga falla se muestra un aviso.
- A zoom bajo (celda en pantalla menor de 13 px) se dibuja solo un punto verde.

## Presentación en el mapa y en el panel

- Cada cigüeña se dibuja con la imagen de su tipo, orientada según su dirección y ajustada a la celda de spawn, sin número encima. Si la casilla en pantalla mide menos de 13 px, se dibuja solo un punto del color de su tipo para localizarla; si falta la imagen del tipo, se dibuja una ficha circular de su color.
- Cada rana se dibuja como una ficha circular turquesa (`#16a085`) con el número de su jugador (1–N) sobre la casilla de nenúfar, con el mismo estilo que las cigüeñas. Si la casilla en pantalla mide menos de 13 px, se dibuja solo un punto turquesa. Se pinta por encima de cigüeñas y vegetación.
- Cada vegetación se dibuja con la imagen única de la vegetación (`Recurso/imagenes/Mapa/vegetacion.png`), recortada de márgenes transparentes, centrada y ajustada a la celda en su lado mayor sin rotación. Si la imagen aún no ha cargado o falla, se usa la ficha circular verde (`#3f8f4a`) sin número como respaldo. Si la casilla en pantalla mide menos de 13 px, se dibuja solo un punto verde.
- La lista del panel muestra todas las cigüeñas colocadas, incluidas las de estaciones anteriores, con su tipo y la dirección a la que miran (`Mirando N/E/S/O`); el contador y el resumen usan el total acumulado sobre 16 y la línea **Mazo restante** indica las cartas que quedan por tipo. Las ranas se listan en orden de aparición con el número y nombre del jugador y su sector actual (`Sector N` o `Sin sector`), resaltando la rana del turno con `Mueve ahora`; el contador es `K / J` (ranas colocadas sobre jugadores). En el mapa, la rana del turno lleva un aro discontinuo turquesa claro y la seleccionada un aro sólido. La sección de vegetación muestra todas las vegetaciones colocadas y su contador.
- Al empezar la partida se notifica «Aparecen N ranas: una por jugador, sobre nenúfares.» (o los avisos de saturación si no caben todas), además de la vegetación y las cigüeñas de la estación 1.
- Las notificaciones aparecen en la capa de notificaciones del modo juego sin bloquear la interacción.

## Ajustes de vista

El botón **⚙ Ajustes** de los controles del mapa abre el diálogo modal **Ajustes de vista**, disponible durante la partida. Los cambios son solo de vista: no modifican `partida.mapa` ni el catálogo de terrenos del editor.

### Fondo de calco

- **Mostrar fondo:** activa o desactiva la visibilidad del fondo en la partida. Si la plantilla lo trae oculto pero tiene imagen, se puede mostrar solo para esta vista.
- **Intensidad:** deslizador de 0 a 100 % que ajusta la opacidad del fondo.
- **Restablecer fondo:** quita los overrides y vuelve a `mapa.fondo.visible` y `mapa.fondo.opacidad`.
- Si el mapa no tiene imagen de fondo, los controles de esta sección quedan desactivados y se muestra un aviso. El botón de restablecer también queda desactivado si no hay overrides de fondo.
- La imagen se carga con la misma sincronización del fondo que usa el editor, aunque la plantilla la tenga oculta, para que el override de visibilidad funcione.

### Colores de terrenos

- Se muestran los **6 terrenos** del catálogo: Agua poco profunda, Agua profunda, Vegetación, Nenúfar, Tierra y Nidos de huevos.
- Cada fila tiene un selector de color y un botón **Restablecer** que elimina el override de ese terreno y vuelve a su color del catálogo. El botón está desactivado si el terreno no tiene color personalizado.
- El marcador de spawn no es personalizable en esta fase; conserva su estilo.
- **Restablecer todo** limpia a la vez los overrides de fondo, de todos los terrenos y de los elementos del mapa, y queda desactivado cuando no hay ninguna personalización.

### Elementos del mapa

- La sección **Elementos del mapa** tiene una casilla por cada elemento del catálogo `Script/dominio/constantes/elementosMapa.js`: **Cuadrícula**, **Sectores (líneas y nombres)**, **Campos de aparición de cigüeñas**, **Cigüeñas**, **Ranas** y **Vegetación**. Todas empiezan visibles.
- Desmarcar una casilla oculta ese elemento en el mapa; volver a marcarla lo muestra. **Restablecer elementos** los devuelve todos a visible.
- Ocultar un elemento es **solo visual**: no cambia el mapa ni la partida. Las cigüeñas, ranas y vegetaciones siguen existiendo y se colocan igual; el panel sigue mostrando sus contadores y listas; las casillas de spawn siguen sirviendo para colocar cigüeñas aunque no se vean sus números.
- Solo se guardan los elementos **ocultos**: un id ausente de `elementosVisibles` significa visible.

### Aplicación y persistencia

- Cada cambio se aplica en vivo al lienzo; el resto de la interfaz (panel, estaciones y oleadas) no se reconstruye.
- Al cerrar el diálogo con **Aplicar**, con ×, con `Esc` o haciendo clic fuera se guardan las preferencias actuales en `localStorage['guerrilla-pantano:preferencias-vista']`.
- Al abrir `juego.html` se recuperan las preferencias guardadas. Si el archivo local está corrupto, se descartan con un aviso por consola y se vuelven a los valores por defecto.
- **Elegir otro mapa** conserva las preferencias de vista, porque no pertenecen a la partida en curso.
- Los valores guardados se normalizan: `fondoVisible` booleano o `null`, `fondoIntensidad` entre 0 y 1 o `null`, `coloresTerreno` con colores `#rrggbb` válidos solo para ids de terrenos conocidos y `elementosVisibles` con `false` solo para ids del catálogo de elementos del mapa (cualquier otro valor o id se descarta).

## Relación con el código y las pruebas

- Reglas y modelo: [modelo-datos.md](../codigo/modelo-datos.md) y [arquitectura.md](../codigo/arquitectura.md).
- Uso paso a paso: [manual-uso.md](../guias/manual-uso.md).
- Comprobaciones: [manuales.md](../pruebas/manuales.md).
