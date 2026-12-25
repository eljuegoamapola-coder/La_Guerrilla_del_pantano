# Pruebas manuales

## Preparación

```bash
cd "Ruta del proyecto"
python3 -m http.server 8000
```

Abrir `http://localhost:8000/` en un navegador de escritorio. Usar una ventana de al menos 1280 × 800 para comprobar el diseño completo. Para probar el editor directamente, se puede abrir `http://localhost:8000/main.html`; para el modo juego, `http://localhost:8000/juego.html`.

## Lista de comprobación

### Pantalla de inicio

- [ ] Al abrir `http://localhost:8000/` aparece la pantalla de inicio sin errores en la consola.
- [ ] Se ven las dos opciones numeradas: **1 · Crear mapa** y **2 · Jugar**.
- [ ] La opción **1 · Crear mapa** abre el editor de mapas (`main.html`).
- [ ] La opción **2 · Jugar** abre el modo juego (`juego.html`).
- [ ] El botón Atrás del navegador (y el enlace **Inicio** en el modo juego) vuelven a la pantalla de inicio.
- [ ] El editor sigue cargando sin errores al abrir `http://localhost:8000/main.html` directamente.

### Modo juego: elegir mapa y preparar partida

- [ ] Al pulsar **2 · Jugar** se abre `juego.html` sin errores en la consola.
- [ ] El paso **Elegir mapa** muestra la biblioteca de plantillas de este navegador, **Cargar ejemplo** e **Importar JSON**.
- [ ] Las plantillas de la biblioteca solo ofrecen **Jugar** (no se pueden editar ni eliminar desde aquí).
- [ ] **Cargar ejemplo** pasa a **Preparar partida** con el resumen del mapa: 4 / 4 sectores con spawn, 8 casillas de spawn, 16 como máximo de cigüeñas, 14 como vegetación al inicio y 8 nenúfares.
- [ ] El resumen avisa de que la plantilla de ejemplo permite colocar como máximo 8 cigüeñas.
- [ ] La preparación explica la regla de las ranas (una por jugador, en un nenúfar de un cuadrante al azar sin repetir nenúfar) y que la vegetación aparece solo al empezar la partida: 3 fichas por sector impar y 4 por sector par sobre tierra sin spawn.
- [ ] La preparación muestra **Mazo de cigüeñas · 16 cartas** con cinco tipos y sus cantidades: Reproductora × 5, Territorial × 4, Hambrienta × 3, Cazadora × 2 y Merodeadora × 2, cada uno con su punto de color, y la ayuda del robo sin reemplazo.
- [ ] **Importar JSON** carga una plantilla exportada; un archivo inválido muestra un error claro.
- [ ] El selector de jugadores ofrece de 2 a 8 y actualiza la tabla:
  - 2–5 jugadores: `4, 5, 3, 4` (total 16).
  - 6 jugadores: `5, 4, 4, 3` (total 16).
  - 7 jugadores: `6, 3, 3, 4` (total 16).
  - 8 jugadores: `7, 3, 4, 2` (total 16).
- [ ] Debajo del selector aparecen tantos campos de nombre como jugadores (4 por defecto), vacíos, con `Jugador 1`… como marcador y un máximo de 24 caracteres.
- [ ] Pulsar **Empezar partida** con algún nombre vacío no inicia la partida: muestra el aviso «Escribe el nombre del jugador N antes de empezar la partida.» y enfoca el primer campo vacío. Al escribir en un campo o cambiar el número de jugadores, el aviso desaparece.
- [ ] Al cambiar el número de jugadores se añaden o quitan campos conservando los nombres ya escritos (por ejemplo 4 → 2 → 4 recupera todos); también se conservan tras **Volver a elegir mapa** y cargar otro mapa.
- [ ] Con todos los nombres escritos, **Empezar partida** inicia la partida y el panel muestra la sección **Jugadores** con su contador y la lista numerada de nombres.
- [ ] Los nombres repetidos están permitidos y los espacios al principio o al final se recortan al empezar.
- [ ] **Volver a elegir mapa** regresa al paso de selección sin pedir confirmación y sin perder cambios en la biblioteca.
- [ ] Un mapa sin cuadrantes o sin casillas de spawn muestra los avisos correspondientes.
- [ ] Un mapa sin nenúfares dentro de cuadrantes avisa de que no aparecerá ninguna rana; uno con menos de 8 nenúfares indica cuántas ranas caben como máximo.
- [ ] Un mapa sin casillas de tierra sin spawn en algún sector avisa de cuántas vegetaciones permite ese sector (o de que no aparecerá ninguna).
- [ ] **Empezar partida** entra en la partida mostrando la estación 1 y la oleada `1 / 3`.

### Modo juego: estaciones, oleadas y cigüeñas

- [ ] Con 4 jugadores y la plantilla de ejemplo aparecen 4 cigüeñas al empezar la estación 1.
- [ ] Cada cigüeña se dibuja con la imagen PNG de su tipo (Reproductora, Territorial, Hambrienta, Cazadora, Merodeadora) sobre una casilla de spawn, sin número encima y ajustada a la celda: el triángulo visible llena la celda en su lado mayor sin deformarse ni sobresalir; ninguna casilla tiene dos cigüeñas.
- [ ] El triángulo de cada cigüeña apunta hacia dentro del mapa según su casilla: lado izquierdo → derecha, lado derecho → izquierda, arriba → abajo, abajo → arriba; esquinas con prioridad horizontal (izquierda → derecha, derecha → izquierda); centro exacto → arriba.
- [ ] Con el zoom muy reducido (celda en pantalla menor de 13 px) cada cigüeña se ve como un punto del color de su tipo.
- [ ] La lista lateral muestra cada cigüeña con su número (ficha del color de su tipo), tipo, dirección (`Mirando N/E/S/O`), sector, casilla y estación de aparición.
- [ ] La sección **Cigüeñas en el mapa** muestra la línea **Mazo restante** con las cartas que quedan por tipo: al empezar con 4 jugadores son 12 cartas; tras la estación 2, 7; tras la 3, 4; tras la 4, «agotado».
- [ ] Los tipos de las cigüeñas siguen la composición del mazo: con 16 cigüeñas aparecidas hay exactamente 5 Reproductoras, 4 Territoriales, 3 Hambrientas, 2 Cazadoras y 2 Merodeadoras, y ningún tipo supera sus cartas.
- [ ] Si el mapa se satura (por ejemplo, el ejemplo con 8 casillas de spawn), el mazo restante conserva las cartas que no se han robado.
- [ ] Al empezar dos partidas distintas, el orden de los tipos robados cambia.
- [ ] **Finalizar oleada** está deshabilitado mientras falte alguna rana por mover en la oleada; cuando todas han movido, se habilita y al pulsarlo se mueven las cigüeñas y después avanza `1 / 3` → `2 / 3` → `3 / 3`, con el turno de las ranas de nuevo en el jugador 1.
- [ ] Al finalizar la oleada 3 empieza la **estación 2**, oleada `1 / 3`, y se sortean las cigüeñas de la nueva estación.
- [ ] Si un mapa tiene menos casillas de spawn libres que cigüeñas programadas para una estación, aparecen las que caben y se muestra un aviso.
- [ ] Pueden aparecer varias cigüeñas en el mismo sector sin repetir casilla.
- [ ] Al llegar a la estación 5 no aparecen más cigüeñas y las oleadas siguen avanzando.
- [ ] Los nombres de la sección **Jugadores** del panel se conservan al avanzar oleadas y estaciones; al recargar `juego.html` se pierden con la partida.

### Modo juego: movimiento de las cigüeñas

- [ ] Cada cigüeña muestra en el mapa su previsualización de movimiento: las casillas por las que pasará y el destino aparecen oscurecidas con el color de su tipo en transparencia, con el destino más marcado; a zoom muy bajo se ve un punto del color en el destino.
- [ ] Al pulsar **Finalizar oleada**, cada cigüeña queda exactamente en la casilla que marcaba su previsualización y se muestra la previsualización del siguiente turno.
- [ ] Sin obstáculos delante, cada cigüeña avanza hasta 3 casillas en línea recta en su dirección y conserva la dirección.
- [ ] Al topar con vegetación (terreno o ficha) o con otra cigüeña, la bordea con un paso lateral por un lado; si un lado está bloqueado prueba el otro; si ambos lo están, se queda quieta.
- [ ] El agua profunda se vuela por zonas: entrar cuesta 1 y salir cuesta 1, y las casillas de agua profunda seguidas se sobrevuelan gratis (un lago de 3 casillas se cruza con 2 movimientos y aún queda 1 para avanzar). Si el turno acaba sobre agua profunda, la cigüeña se desliza hasta la última casilla de agua de su rumbo y en el siguiente turno sale hacia delante y sigue moviéndose.
- [ ] Al salir por un borde del mapa, la cigüeña reaparece por el borde contrario en la misma fila o columna; si esa casilla está bloqueada, aparece en la casilla libre más cercana de ese borde.
- [ ] Dos cigüeñas nunca comparten casilla tras finalizar una oleada.
- [ ] Ocultar **Cigüeñas** en Ajustes → Elementos del mapa oculta también las previsualizaciones de movimiento.

### Modo juego: ranas de los jugadores

- [ ] Con 4 jugadores y la plantilla de ejemplo, al pulsar **Empezar partida** se notifica «Aparecen 4 ranas: una por jugador, sobre nenúfares.» y aparecen 4 ranas desde el principio de la partida.
- [ ] Cada rana está sobre una casilla de terreno `nenufar` dentro de un cuadrante, y ninguna casilla tiene dos ranas.
- [ ] Ninguna rana aparece en el cuadrante C del ejemplo (no tiene nenúfares).
- [ ] Cada rana se dibuja como una ficha circular turquesa (`#16a085`) con el número del jugador (1–4); a zoom bajo se ve un punto turquesa.
- [ ] El panel muestra la sección **Ranas en el mapa** con contador `4 / 4`, el resumen `Ranas: 4 / 4` y una fila por rana en orden de aparición con el número y nombre del jugador y `Sector N`.
- [ ] El orden de la lista de ranas (y de los jugadores en el mapa) es aleatorio y puede variar entre partidas; el número de la ficha siempre coincide con el jugador de la fila.
- [ ] Al avanzar oleadas y estaciones las ranas no cambian ni se vuelve a notificar su aparición; al recargar `juego.html` se pierden con la partida.
- [ ] Un mapa con menos nenúfares que jugadores coloca solo las ranas que caben y muestra el aviso «Solo aparecen X de Y ranas: no hay más nenúfares libres.»; un mapa sin nenúfares dentro de cuadrantes no coloca ninguna y avisa.
- [ ] Un nenúfar con marcador de spawn de cigüeña puede recibir una rana; los nenúfares fuera de cuadrantes se ignoran.

### Modo juego: movimiento de las ranas

- [ ] Al empezar la partida el panel muestra **Turno de las ranas: mueve el jugador 1 · Nombre.**, la fila del jugador 1 resaltada con `Mueve ahora`, la fila de su rana resaltada con `Mueve ahora` y la rana del jugador 1 con un aro discontinuo turquesa claro en el mapa, sea cual sea el orden de la lista de ranas.
- [ ] **Finalizar oleada** aparece deshabilitado mientras falte alguna rana por mover en la oleada.
- [ ] Clic sin arrastrar sobre la rana del turno la selecciona (aro sólido blanco y turquesa) y muestra un aviso; pulsar la rana de otro jugador muestra el aviso «No es el turno de …» sin seleccionarla.
- [ ] Con la rana seleccionada, clic en una casilla libre del mapa la mueve allí, avanza el turno al siguiente jugador con rana y actualiza el resaltado del panel y del mapa.
- [ ] Se puede mover la rana a cualquier terreno (tierra, agua, nenúfar o vegetación) salvo a una casilla ocupada por otra rana o por una cigüeña; en esos casos se muestra el aviso («Otra rana ocupa esa casilla.» / «Una cigüeña ocupa esa casilla.») y la rana sigue seleccionada.
- [ ] Pulsar la propia casilla de la rana seleccionada pasa turno sin moverla y sin cambiar la lista de ranas.
- [ ] `Esc` deselecciona la rana; arrastrar sobre el mapa desplaza la vista sin mover ranas ni cambiar el turno; la rueda y el doble clic sobre zona vacía siguen funcionando como antes.
- [ ] Al mover una rana a otro cuadrante, el panel muestra el nuevo `Sector N`; si queda fuera de todos los cuadrantes muestra `Sin sector`.
- [ ] Los turnos van en orden 1 → 2 → … → N, aunque las ranas aparezcan en orden aleatorio en la lista y en el mapa. Si algún jugador se quedó sin rana por falta de nenúfares, se salta su turno.
- [ ] Tras mover (o pasar turno) el último jugador con rana se muestra «Todas las ranas han movido: ya puedes pulsar Finalizar oleada.», el indicador cambia a «Todas las ranas han movido en esta oleada.», **Finalizar oleada** se habilita y las filas de jugadores indican `Ya ha movido`.
- [ ] Al pulsar **Finalizar oleada** se mueven las cigüeñas, avanza la oleada y el turno vuelve al jugador 1 (o al primer jugador con rana), con **Finalizar oleada** de nuevo deshabilitado.
- [ ] En un mapa sin nenúfares (ninguna rana) el indicador muestra «No hay ranas en el mapa: puedes finalizar la oleada.» y el botón está habilitado desde el principio.
- [ ] Ocultar **Ranas** en Ajustes → Elementos del mapa oculta los resaltados del mapa (la interacción y el turno siguen funcionando).
- [ ] Recargar `juego.html` pierde la partida y la selección, igual que antes.

### Modo juego: vegetación inicial

- [ ] Al pulsar **Empezar partida** se notifica cuántas vegetaciones aparecen: 3 por sector impar y 4 por sector par (14 con 4 cuadrantes).
- [ ] El resumen del panel muestra `Vegetación: 14` y la sección **Vegetación en el mapa** lista las 14 fichas con su sector.
- [ ] Por sector aparecen exactamente 3 en los impares (1 y 3) y 4 en los pares (2 y 4); ninguna casilla se repite.
- [ ] Todas las vegetaciones caen sobre casillas de tierra sin marcador de spawn y se dibujan con la imagen `Recurso/imagenes/Mapa/vegetacion.png`, ajustada a la celda sin deformarse ni girar, sin número encima; mientras carga o si faltara la imagen se ven fichas circulares verdes sin número.
- [ ] Con el zoom muy reducido (celda en pantalla menor de 13 px) cada vegetación se ve como un punto verde.
- [ ] Al avanzar oleadas y empezar estaciones nuevas la vegetación no cambia (sigue en 14) y no se vuelve a notificar.
- [ ] Un mapa con pocas casillas de tierra sin spawn en un sector coloca las que caben y muestra un aviso por sector; si no cabe ninguna, avisa de que no aparecerá vegetación en él.
- [ ] Un mapa sin cuadrantes avisa de que no aparecerá vegetación.
- [ ] La rueda del ratón hace zoom y el arrastre desplaza la vista.
- [ ] Los botones `−`, `+`, **Encajar** y el doble clic centran o ajustan la vista.
- [ ] **Elegir otro mapa** pide confirmación: **Seguir jugando** (o cerrar el diálogo) conserva la partida y **Abandonar** vuelve a la selección de mapa.
- [ ] El mapa no se modifica en el editor ni en la biblioteca tras jugar.
- [ ] Al recargar `juego.html` la partida no se conserva: se vuelve a **Elegir mapa**.

### Modo juego: ajustes de vista

- [ ] Durante la partida aparece el botón **⚙ Ajustes** junto a los controles de zoom y abre el diálogo **Ajustes de vista** sin errores en la consola.
- [ ] Con la plantilla de ejemplo (sin imagen de fondo), los controles de fondo aparecen desactivados y se muestra un aviso.
- [ ] Con un mapa que tenga imagen de fondo, **Mostrar fondo** permite mostrarlo aunque la plantilla lo traiga oculto y **Intensidad** cambia su opacidad en vivo de 0 a 100 %.
- [ ] **Restablecer fondo** devuelve la visibilidad y la intensidad a los valores de la plantilla.
- [ ] Se ven los 6 terrenos con su color actual; cambiar un color repinta el mapa al instante sin modificar la plantilla.
- [ ] **Restablecer** en un terreno vuelve a su color del catálogo y **Restablecer todo** limpia todos los ajustes.
- [ ] La sección **Elementos del mapa** muestra las 6 casillas (Cuadrícula, Sectores, Campos de aparición de cigüeñas, Cigüeñas, Ranas y Vegetación), todas marcadas al empezar.
- [ ] Desmarcar cada elemento lo oculta al instante en el mapa y volver a marcarlo lo muestra; **Restablecer elementos** los devuelve todos a visible.
- [ ] Ocultar **Campos de aparición de cigüeñas** quita las placas numeradas, pero al finalizar oleadas las cigüeñas siguen apareciendo en esas casillas y el panel sigue mostrando sus totales; ocultar cigüeñas, ranas o vegetación solo quita su dibujo y el panel sigue contando y listando esas piezas. Ocultar **Sectores** quita líneas y nombres, y **Cuadrícula** quita las líneas finas.
- [ ] Los elementos ocultos se guardan al cerrar el diálogo y siguen ocultos tras recargar `juego.html` y tras **Elegir otro mapa**; **Restablecer todo** los vuelve a mostrar.
- [ ] **Aplicar**, ×, `Esc` y clic fuera cierran el diálogo y guardan los ajustes; al recargar `juego.html` y volver a una partida los ajustes siguen aplicados.
- [ ] **Elegir otro mapa** conserva los ajustes de vista.
- [ ] El editor (`main.html`) sigue mostrando los colores originales del catálogo y el fondo de la plantilla sin cambios aunque se hayan personalizado los ajustes en el modo juego.

### Carga y estado vacío

- [ ] La página carga sin errores en la consola.
- [ ] Se ve el estado vacío con los botones **Crear mapa**, **Cargar ejemplo** e **Importar JSON**.
- [ ] **Cargar ejemplo** abre la plantilla de 16 × 16 con cuatro cuadrantes, lagunas, arroyo y casillas de spawn.
- [ ] Los paneles muestran 100 % de cobertura y cuatro grupos de spawn.

### Creación de mapas

- [ ] **Nuevo** permite indicar nombre, ancho, alto y terreno inicial.
- [ ] Los valores fuera de 1–100 se rechazan con un mensaje.
- [ ] Se puede crear un mapa de 1 × 1 y otro de 100 × 100.
- [ ] El mapa se rellena con el terreno base elegido.
- [ ] Al intentar crear otro mapa con uno abierto se pide confirmación.
- [ ] Cancelar la confirmación conserva el mapa actual.

### Pintado

- [ ] El pincel pinta al arrastrar sin dejar huecos.
- [ ] El relleno por inundación pinta solo la zona conectada del mismo terreno.
- [ ] El rectángulo previsualiza y pinta al soltar.
- [ ] El borrador devuelve las casillas al terreno base.
- [ ] El gotero selecciona el terreno (o el spawn) de la casilla y vuelve al pincel.
- [ ] Se pueden pintar los seis terrenos y el marcador Spawn.
- [ ] Marcar una casilla de spawn muestra su identificador `N.M` encima del terreno.
- [ ] Añadir varias casillas de spawn en un cuadrante las numera 1, 2, 3...
- [ ] En otro cuadrante la numeración empieza de nuevo en 1.
- [ ] Quitar un spawn y volver a marcarlo no reutiliza el número (usa el siguiente).
- [ ] Deshacer revierte un trazo completo.
- [ ] Rehacer vuelve a aplicar el cambio.
- [ ] El historial no crea una entrada por cada celda de un mismo trazo.

### Cámara y lienzo

- [ ] La rueda hace zoom manteniendo el punto bajo el cursor.
- [ ] `Espacio` + arrastrar desplaza la vista.
- [ ] **Encajar** centra el mapa y ajusta el zoom.
- [ ] Los botones `+`, `−` y el porcentaje funcionan.
- [ ] La barra de estado muestra coordenadas, terreno, cuadrante y spawn bajo el cursor.
- [ ] La cuadrícula se oculta a zoom muy bajo.

### Cuadrantes

- [ ] Se puede dibujar un cuadrante arrastrando.
- [ ] Un cuadrante fuera del mapa se rechaza.
- [ ] Un cuadrante solapado se rechaza y se avisa.
- [ ] La cobertura incompleta se marca en gris y en el panel.
- [ ] Los solapes se marcan en rojo.
- [ ] **Generar rejilla** reemplaza los cuadrantes y cubre exactamente todo el mapa.
- [ ] Editar nombre, color, posición y tamaño actualiza el mapa.
- [ ] **Dividir ↔** y **Dividir ↕** generan dos cuadrantes que cubren la zona original.
- [ ] Eliminar un cuadrante conserva el terreno y actualiza la cobertura.
- [ ] Al seleccionar un terreno después de dibujar cuadrantes, se vuelve al pincel.

### Spawn de cigüeña

- [ ] El número de grupo se puede editar manualmente en el cuadrante.
- [ ] Las casillas con spawn del cuadrante muestran el identificador `N.M`.
- [ ] Pintar Spawn encima de agua, vegetación o tierra no cambia el suelo.
- [ ] Pintar un terreno encima de un spawn conserva el marcador.
- [ ] El Borrador quita primero el spawn y conserva el terreno; una segunda pasada devuelve la casilla al terreno base.
- [ ] Sin número se muestra `?` o `N.?` y la validación avisa.
- [ ] Los spawns fuera de un cuadrante son un error de validación.
- [ ] Los grupos aparecen agrupados en el panel de validación.
- [ ] Al abrir o importar una plantilla sin números se pregunta si numerarlos automáticamente.

### Selección y edición de casillas

- [ ] La herramienta **Seleccionar** (`S`) activa el cursor de selección.
- [ ] Al hacer clic en una casilla, se resalta y se selecciona su cuadrante.
- [ ] El panel derecho muestra posición, terreno, cuadrante e identificador.
- [ ] Se puede editar el número de casilla de un spawn (1–999).
- [ ] Un valor fuera de rango, vacío o duplicado se rechaza con un aviso.
- [ ] `Esc` limpia la selección de casilla y cuadrante.

### Fondo de calco

- [ ] **Tablero escaneado** carga `Base_completa.webp` y se ve sobre el terreno.
- [ ] Se puede cargar otra imagen desde archivo.
- [ ] Opacidad, escala y visibilidad modifican la imagen.
- [ ] **Mover fondo** permite arrastrarla.
- [ ] **Recentrar** recupera la colocación inicial.
- [ ] **Quitar** elimina la imagen.
- [ ] El fondo se conserva al guardar y recargar.

### Persistencia

- [ ] El autoguardado recupera el mapa al recargar la página.
- [ ] **Guardar** añade la plantilla a la biblioteca.
- [ ] **Abrir** lista las plantillas guardadas.
- [ ] Abrir una plantilla pide confirmación y la carga correctamente.
- [ ] Eliminar una plantilla la quita de la biblioteca tras confirmar.
- [ ] Exportar descarga un `.json` con nombre seguro.
- [ ] Importar un `.json` exportado reconstruye dimensiones, terrenos, cuadrantes y fondo.
- [ ] Un JSON corrupto o con terrenos desconocidos se rechaza con un mensaje claro.
- [ ] Exportar una plantilla con huecos o solapes pide confirmación.

### Interacción general

- [ ] Los atajos `B`, `G`, `R`, `E`, `I`, `S`, `C`, `F` cambian de herramienta.
- [ ] Los atajos funcionan aunque el foco esté en un botón de la interfaz.
- [ ] Los atajos no interfieren al escribir en campos.
- [ ] Los diálogos se cierran con `Esc` y con el botón ×.
- [ ] Las notificaciones informan de errores y éxitos sin bloquear la edición.
- [ ] No aparecen errores en la consola durante los flujos anteriores.

## Pruebas automáticas del dominio

Requiere Node.js 22 o superior.

```bash
node Script/pruebas/dominio.pruebas.mjs
node Script/pruebas/partida.pruebas.mjs
node Script/pruebas/movimientoCiguena.pruebas.mjs
node Script/pruebas/preferenciasVista.pruebas.mjs
```

Las primeras comprueban pintado inmutable, relleno, cuadrantes, solapes, cobertura, spawns, serialización, la plantilla de ejemplo y el historial. Las de `partida.pruebas.mjs` comprueban el catálogo de tipos y direcciones de cigüeña (incluidas las rutas de imagen) y la composición del mazo, el barajado determinista con semilla, el robo sin reemplazo (tipo de cada cigüeña, cartas restantes, agotamiento del mazo, saturación sin gastar cartas y error con mazo vacío), la dirección de aparición según el borde más cercano con prioridad horizontal en empates y norte en el centro exacto, la tabla de apariciones por número de jugadores, la normalización y validación de los nombres de jugadores (recorte, límite de 24 caracteres, relleno defensivo, obligatoriedad, copia en la partida y conservación al finalizar oleadas), la progresión de estaciones y oleadas, el sorteo determinista con aleatorio inyectado, la ausencia de casillas repetidas, la saturación de spawns, el tope de 16 cigüeñas, que desde la estación 5 no aparecen más cigüeñas, las ranas de los jugadores (una por jugador, siempre sobre nenúfar dentro de cuadrante y sin repetir, orden de jugadores en permutación aleatoria, determinismo con semilla, saturación con aviso, idempotencia, conservación al avanzar oleadas, inclusión de nenúfares con spawn e ignorado de nenúfares fuera de cuadrante) y la vegetación inicial: 3 por sector impar y 4 por sector par, solo sobre tierra sin spawn, saturación por sector con avisos, que no cambia al avanzar las oleadas y que una segunda llamada no supera la cuota. Las de `movimientoCiguena.pruebas.mjs` comprueban las reglas comunes de movimiento: vuelo recto de 3 pasos, bordeo de vegetación del mapa y de fichas por lado aleatorio y alternativo, bloqueo por ambos lados, coste del agua profunda por zonas (casilla aislada 1+1, cruzar un lago gastando 2 y seguir avanzando, deslizarse hasta la orilla lejana al entrar con el último punto, salir al turno siguiente, orilla bloqueada y tope de sobrevuelo en mapas de solo agua), agua poco profunda normal, salida por los bordes con reaparición en la misma fila/columna o en la casilla libre más cercana, estorbo entre cigüeñas sin compartir casilla, coincidencia exacta entre la previsualización y el movimiento al finalizar la oleada y determinismo con semilla. Las de `preferenciasVista.pruebas.mjs` comprueban la normalización de colores hexadecimales, la intensidad del fondo, los ids de terreno permitidos, los elementos del mapa ocultos (solo `false` y solo ids del catálogo) y el descarte de valores no válidos.

## Comprobaciones técnicas realizadas durante el desarrollo

Se verificó con Firefox headless y WebDriver:

- Carga inicial sin error fatal.
- Creación de un mapa de 16 × 16.
- Pintado de agua profunda con trazo continuo.
- Creación de un cuadrante que cubre todo el mapa.
- Asignación del grupo de spawn `40`.
- Pintado de dos casillas de spawn y visualización del grupo.
- Deshacer y rehacer del trazo.
- Carga del tablero escaneado como fondo y persistencia tras recargar.
- Guardado en biblioteca, apertura, eliminación y confirmaciones.
- Generación de una rejilla de 4 × 4.
- Importación del ejemplo desde archivo.
- Comprobación de que no se registran errores de JavaScript.

En el modo juego se verificó en el navegador:

- Apertura de `juego.html` desde la pantalla de inicio sin errores de consola.
- Carga de la plantilla de ejemplo y actualización de la tabla al cambiar de jugadores.
- Campos de nombre obligatorios en la preparación: sin nombres muestra aviso y enfoca el primer campo vacío sin iniciar; con nombres completa la lista de la sección **Jugadores** del panel y conserva lo escrito al cambiar el número de jugadores.
- Inicio de partida con la estación 1 y 4 cigüeñas colocadas en casillas de spawn distintas.
- La preparación muestra los nenúfares disponibles (8 en el ejemplo) y, al empezar la partida, aparece una rana por jugador sobre nenúfares distintos (4 con 4 jugadores, ninguna en el cuadrante sin nenúfares), con ficha turquesa numerada, notificación, contador `K / J` y lista en el panel; las ranas no cambian al avanzar oleadas.
- La preparación muestra la vegetación prevista (14 en el ejemplo) y, al empezar la partida, se colocan 3 vegetaciones por sector impar y 4 por sector par solo sobre tierra sin spawn (14 en total), con su notificación, contador y lista en el panel.
- Al avanzar oleadas la vegetación permanece en 14 y se dibuja con la imagen de vegetación ajustada a la celda, con punto verde a zoom bajo (y ficha circular `#3f8f4a` solo como respaldo si la imagen no carga).
- Avance de oleadas y comienzo de la estación 2 con aviso por saturación en la plantilla de ejemplo.
- Confirmación al abandonar la partida y vista de solo lectura (sin cambios en el editor).
- Zoom con botones y encaje del mapa.
- Diálogo **Ajustes de vista**: controles de fondo desactivados sin imagen, cambio de color de terreno con repintado inmediato, ocultación y restauración de los 6 elementos del mapa con repintado inmediato, guardado al cerrar, recuperación tras recargar y restablecimiento.
- Mapa de prueba con imagen de fondo: mostrar fondo, cambiar intensidad y comprobar el repintado; **Restablecer todo** vuelve a los valores de la plantilla.
- Comprobación de que el editor sigue cargando y funcionando tras los cambios en el lienzo, sin aplicar los ajustes de vista del modo juego.

También se ejecutaron pruebas de dominio en Node sobre:

- Inmutabilidad del pintado.
- Relleno por inundación.
- Creación y validación de cuadrantes.
- Detección de solapes.
- División de cuadrantes.
- Generación de rejillas.
- Cálculo de cobertura.
- Análisis de spawns.
- Serialización y deserialización.
- Historial del almacén.
- Tabla de apariciones del modo juego por número de jugadores.
- Nombres de jugadores: normalización con recorte, límite de 24 caracteres y relleno defensivo; validación estricta en `crearPartida`; conservación al cambiar oleadas y estaciones.
- Progresión de estaciones y oleadas.
- Colocación aleatoria de cigüeñas sin repetir casilla, saturación y tope de 16.
- Ranas de los jugadores: una por jugador sobre nenúfar dentro de cuadrante sin repetir, orden de aparición aleatorio, reproducibilidad con semilla, saturación con aviso, idempotencia, inclusión de nenúfares con spawn, ignorado de nenúfares fuera de cuadrante y conservación al avanzar oleadas.
- Vegetación inicial: 3 por sector impar y 4 por sector par, solo sobre tierra sin spawn, reproducibilidad con semilla, saturación con avisos por sector, estabilidad al avanzar oleadas e idempotencia de la cuota.
- Normalización de las preferencias de vista: colores, intensidad del fondo, terrenos permitidos, elementos del mapa ocultos y valores inválidos.
