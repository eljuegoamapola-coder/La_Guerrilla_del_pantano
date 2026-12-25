# Manual de uso

## 1. Abrir el proyecto

Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Abre en el navegador:

```text
http://localhost:8000/
```

Aparece la pantalla de inicio con dos opciones:

- **1 · Crear mapa:** entra en el editor de plantillas (`main.html`).
- **2 · Jugar:** entra en el modo juego (`juego.html`) para elegir un mapa y seguir estaciones y oleadas.

También puedes abrir el editor directamente en `http://localhost:8000/main.html` o el modo juego en `http://localhost:8000/juego.html`. Para volver a la pantalla de inicio, usa el botón Atrás del navegador o, en el modo juego, el enlace **Inicio**.

No uses doble clic sobre los archivos HTML: el proyecto usa módulos ES y necesita un servidor local.

## 2. Crear una plantilla

1. Pulsa **Crear mapa** en el estado vacío o **Nuevo** en la barra superior.
2. Indica nombre, ancho y alto (1–100) y el terreno inicial.
3. Pulsa **Crear mapa**.

El mapa se rellena con el terreno inicial. El borrador siempre devuelve una casilla a ese terreno base.

> Si ya había un mapa abierto, se pedirá confirmación antes de reemplazarlo.

## 3. Barra superior

- **Nuevo:** crea otra plantilla.
- **Abrir:** muestra la biblioteca guardada en este navegador.
- **Guardar:** guarda la plantilla actual en la biblioteca local.
- **Importar:** carga un archivo `.json`.
- **Exportar:** descarga la plantilla como `.json`.
- **Deshacer / Rehacer:** historial de hasta 100 acciones.
- **Cuadrícula:** muestra u oculta las líneas de la cuadrícula.
- **Cobertura:** resalta casillas sin cuadrante o con solape.
- **Zoom:** botones `−`, `+`, porcentaje y **Encajar**.

## 4. Herramientas

| Herramienta | Atajo | Uso |
|---|---|---|
| Pincel | `B` | Pinta arrastrando. |
| Relleno | `G` | Rellena una zona conectada del mismo terreno. |
| Rectángulo | `R` | Arrastra para pintar un rectángulo. |
| Borrador | `E` | Quita primero el spawn (conserva el terreno); si no hay spawn, devuelve la casilla al terreno base. |
| Gotero | `I` | Toma el spawn de una casilla si lo tiene; si no, toma su terreno. |
| Seleccionar | `S` | Haz clic en una casilla para verla y editarla en el panel derecho. |
| Cuadrante | `C` | Dibuja un rectángulo de cuadrante. |
| Fondo | `F` | Arrastra la imagen de calco. |

Atajos adicionales:

- `1`–`6`: selecciona un terreno de la paleta. El Spawn se elige desde la paleta.
- `Ctrl+Z`: deshacer.
- `Ctrl+Shift+Z` o `Ctrl+Y`: rehacer.
- `+` / `-`: acercar o alejar.
- `0`: encajar el mapa.
- `Espacio` + arrastrar: desplazar la vista.
- Rueda del ratón: zoom en el punto del cursor.
- `Esc`: deselecciona el cuadrante actual.

## 5. Pintar terrenos

1. Elige un terreno en la paleta izquierda.
2. Elige una herramienta de pintado.
3. Pinta sobre el lienzo.

Al seleccionar un terreno desde la paleta se vuelve automáticamente al pincel si estabas dibujando cuadrantes, moviendo el fondo o usando el gotero.

La casilla bajo el cursor aparece en la barra inferior con sus coordenadas, terreno, cuadrante e identificador de spawn.

## 6. Crear cuadrantes

### Dibujar a mano

1. Pulsa **Dibujar cuadrante** o la herramienta **Cuadrante**.
2. Arrastra desde una esquina hasta la opuesta.
3. Suelta para crear el cuadrante.

Si el rectángulo se sale del mapa o se solapa con otro, se muestra un aviso y no se crea.

### Generar una rejilla

1. Pulsa **Generar rejilla**.
2. Indica filas y columnas.
3. Pulsa **Generar**.

Esto sustituye los cuadrantes actuales por una rejilla que cubre todo el mapa. Después se pueden dividir o ajustar. La generación automática admite hasta 400 cuadrantes de una vez.

### Editar un cuadrante

1. Selecciónalo en la lista del panel derecho. También puedes hacer clic con la herramienta Cuadrante sobre él.
2. Cambia nombre, color, número de grupo, posición o tamaño.
3. Usa **Dividir ↔** o **Dividir ↕** para partirlo en dos.
4. Usa **Eliminar** para borrarlo; el terreno de sus casillas se conserva.

La validación exige que todos los cuadrantes juntos cubran el mapa y que no haya solapes.

## 7. Spawns de cigüeña

Cada casilla con **Spawn** se identifica con dos números escritos como `N.M`:

- `N`: número de cuadrante (su posición en la lista).
- `M`: número de casilla dentro de ese cuadrante.

El Spawn se pinta **encima** del terreno: la casilla conserva su suelo y, además, queda marcada como punto de aparición.

1. Elige **Spawn** en la paleta y pinta sobre las casillas.
2. Al añadirlas, reciben automáticamente el siguiente número de su cuadrante (máximo + 1). En otro cuadrante la numeración empieza de nuevo en 1.
3. Selecciona el cuadrante que las contiene para editar su **Grupo spawn** (por ejemplo `40`), que se muestra como `G40`.

Para quitar un spawn conservando el terreno:

1. Usa el **Borrador** (`E`) sobre la casilla (quita el spawn y deja el suelo).
2. O selecciona la casilla con **Seleccionar** (`S`) y pulsa **Quitar spawn** en el panel derecho.

Para cambiar el número de casilla:

1. Activa la herramienta **Seleccionar** (`S`).
2. Haz clic en la casilla.
3. En el panel derecho escribe el número (de 1 a 999, sin repetirlo en el mismo cuadrante).

Si una casilla no tiene número se muestra `?` o `N.?`, y la validación avisa. Los spawns fuera de un cuadrante son un error.

Al abrir o importar una plantilla antigua con spawns sin número, el editor pregunta si quieres numerarlos automáticamente por cuadrante.

## 8. Fondo de calco

En el panel **Fondo de calco**:

- **Tablero escaneado:** usa `Recurso/imagenes/Base_completa.webp`.
- **Cargar imagen:** elige otra imagen.
- **Mostrar fondo:** activa o desactiva la capa.
- **Opacidad:** controla cuánto se ve el tablero bajo la interfaz.
- **Escala:** ancho de la imagen en casillas.
- **Mover fondo:** activa la herramienta para arrastrarlo.
- **Recentrar:** vuelve a ajustarlo al mapa.
- **Quitar:** elimina la imagen de la plantilla.

Para repintar encima del tablero escaneado se recomienda una opacidad del 35–50 %.

## 9. Guardar, abrir y exportar

### Sesión automática

El editor autoguarda la sesión en el navegador. Si recargas la página, se recupera el último mapa.

### Biblioteca

- **Guardar** añade o actualiza la plantilla actual en la biblioteca.
- **Abrir** permite abrir o eliminar plantillas de la biblioteca.
- La biblioteca está ligada al navegador y al puerto desde el que se abre el editor.

### Archivos

- **Exportar** descarga un `.json` con la plantilla completa, incluido el fondo embebido.
- **Importar** carga un `.json` previamente exportado.
- Si la plantilla tiene errores de cobertura, al exportar se pide confirmación.

## 10. Validación

El panel **Validación** muestra:

- porcentaje de cobertura;
- casillas sin cuadrante;
- casillas solapadas;
- casillas de spawn fuera de cuadrante;
- grupos de spawn detectados;
- casillas de spawn sin número de casilla;
- números de casilla repetidos dentro de un cuadrante;
- avisos cuando un cuadrante con spawn no tiene número de grupo.

La exportación se puede hacer con errores tras confirmar, pero la plantilla no se considera lista para jugar.

## 11. Jugar una partida

Esta fase del modo juego cubre la **selección de mapa, las estaciones, las oleadas, las apariciones y el movimiento común de las cigüeñas, el movimiento de las ranas de los jugadores en orden de turno, la vegetación inicial y los ajustes de vista**. Todavía no incluye interacciones de las ranas con cigüeñas o vegetación ni el resto de fichas y turnos, y las reglas propias de cada tipo de cigüeña llegarán más adelante.

### Elegir mapa

Al entrar en **Jugar** se muestran tres formas de elegir el mapa:

- **Biblioteca de plantillas:** las guardadas en este navegador desde el editor. Pulsa **Jugar** en la que quieras usar.
- **Importar JSON:** carga un archivo `.json` exportado desde el editor.
- **Cargar ejemplo:** usa la plantilla de ejemplo de 16 × 16.

El mapa se abre en modo solo lectura: no se puede editar, eliminar ni se guarda ninguna modificación sobre la plantilla. En la biblioteca de este paso solo aparece el botón **Jugar**.

### Preparar la partida

Se muestra el nombre y tamaño del mapa, los sectores con casillas de spawn, el total de casillas de spawn, el máximo de cigüeñas, la vegetación que aparecerá al inicio, el total de nenúfares dentro de cuadrantes y avisos si el mapa no tiene cuadrantes, spawns suficientes, nenúfares suficientes para las ranas o casillas de tierra sin spawn para toda la vegetación prevista.

1. Elige el **número de jugadores** (de 2 a 8).
2. Escribe el **nombre de cada jugador** en los campos «Jugador 1», «Jugador 2»… (obligatorio, de 1 a 24 caracteres). Si falta alguno, al pulsar **Empezar partida** se muestra un aviso y el foco pasa al primer campo vacío sin iniciar la partida. Los nombres repetidos están permitidos.
3. Revisa la tabla de cigüeñas que aparecerán en las estaciones 1 a 4 y el resumen **Mazo de cigüeñas · 16 cartas** (Reproductora × 5, Territorial × 4, Hambrienta × 3, Cazadora × 2, Merodeadora × 2).
4. Pulsa **Empezar partida**.

Si cambias el número de jugadores, los nombres ya escritos se conservan por posición (pasar de 4 a 2 y volver a 4 recupera los cuatro). También se conservan al usar **Volver a elegir mapa** y cargar otro mapa mientras la página siga abierta. Los nombres se muestran en la sección **Jugadores** del panel durante la partida y se pierden al recargarla, igual que el resto de la partida.

Si cambias de idea, **Volver a elegir mapa** regresa a la selección sin pedir confirmación.

Tabla de apariciones por estación:

| Jugadores | Estación 1 | Estación 2 | Estación 3 | Estación 4 | Total |
|---|---:|---:|---:|---:|---:|
| 2–5 | 4 | 5 | 3 | 4 | 16 |
| 6 | 5 | 4 | 4 | 3 | 16 |
| 7 | 6 | 3 | 3 | 4 | 16 |
| 8 | 7 | 3 | 4 | 2 | 16 |

El máximo de cigüeñas en el mapa es 16. A partir de la estación 5 no aparecen más cigüeñas, pero las estaciones y oleadas siguen avanzando.

Al empezar la partida se baraja un **mazo de 16 cartas de cigüeña** con la composición del resumen anterior. Cada cigüeña que aparece roba la carta superior y no se repone: su tipo es el de esa carta, y las probabilidades de cada tipo cambian conforme salen cartas. Una partida completa reparte las 16 cartas y agota el mazo; si el mapa se queda sin casillas de spawn, las cartas sobrantes se quedan sin robar.

Al empezar la partida aparece una **rana por jugador**. Cada rana elige un cuadrante al azar entre los que tienen algún nenúfar libre y ocupa un nenúfar libre de ese cuadrante, sin repetir nenúfar; el orden de aparición de los jugadores también es aleatorio, pero el orden de turno para moverlas es siempre el número de jugador (1 → N). En la plantilla de ejemplo hay 8 nenúfares dentro de cuadrantes (4, 1, 0 y 3), así que caben todas las ranas de 2 a 8 jugadores. Si un mapa tiene menos nenúfares que jugadores, aparecen las que caben y se muestra un aviso; los jugadores sin rana se saltan en el turno.

Al empezar la partida también se coloca la **vegetación inicial**: 3 fichas en cada sector impar y 4 en cada sector par, sobre casillas de tierra sin marcador de spawn. Con 4 cuadrantes son 14 vegetaciones. La vegetación no vuelve a aparecer al avanzar las oleadas y tanto sus fichas como las casillas de terreno «Vegetación» son obstáculo para el movimiento de las cigüeñas.

### Estaciones y oleadas

- Cada estación tiene **3 oleadas**.
- Al empezar la partida y al empezar cada estación nueva aparecen cigüeñas.
- El panel derecho muestra la sección **Jugadores** con su contador y la lista numerada de nombres (cada fila indica `Mueve ahora`, `Ya ha movido`, `En espera` o `Sin rana`, y la del turno se resalta), la **estación**, la **oleada** (por ejemplo `2 / 3`), el resumen `Cigüeñas en el mapa: N / 16 · Ranas: K / J · Vegetación: M`, el indicador **Turno de las ranas** con el jugador al que le toca mover, la sección **Ranas en el mapa** con su contador `K / J` y la lista en orden de aparición (número y nombre del jugador y su sector actual `Sector N` o `Sin sector`; la rana del turno se resalta con `Mueve ahora`), la sección **Cigüeñas en el mapa** con el total, la línea **Mazo restante** (cartas que quedan por tipo o «agotado») y la lista de cigüeñas con su número, tipo, dirección (`Mirando N/E/S/O`), sector, casilla de spawn y estación en que apareció, además de la sección **Vegetación en el mapa** con su contador y la lista de vegetaciones con su sector.
- Las cigüeñas se dibujan con la imagen de su tipo (triángulo con el color y el dibujo de cada tipo: Reproductora, Territorial, Hambrienta, Cazadora y Merodeadora), sin número encima y ajustada a la celda. El triángulo apunta hacia dentro del mapa: las del lado izquierdo miran a la derecha, las del derecho a la izquierda, las de arriba hacia abajo y las de abajo hacia arriba; en empates y esquinas mira el borde más cercano con prioridad horizontal, y en el centro exacto al norte. Las ranas se dibujan como fichas circulares turquesa con el número de su jugador; la rana del turno lleva un aro discontinuo turquesa claro y la seleccionada un aro sólido. La vegetación se dibuja con su imagen `Recurso/imagenes/Mapa/vegetacion.png` ajustada a la celda sin número (y una ficha verde de respaldo mientras carga).
- El botón **Finalizar oleada** se habilita cuando todas las ranas han movido en la oleada (o si no hay ranas en el mapa). Al pulsarlo primero se mueven todas las cigüeñas, después se pasa a la siguiente oleada y el turno de las ranas vuelve al jugador 1 (o al primer jugador con rana); al terminar la oleada 3 empieza la estación siguiente y se sortean sus cigüeñas.

### Movimiento de las ranas

Cada jugador mueve su rana una vez por oleada, en orden de número de jugador (1 → 2 → … → N). Los jugadores sin rana se saltan.

1. Pulsa (clic sin arrastrar) sobre la **rana del turno** (la que lleva el aro discontinuo). Se selecciona y se muestra un aviso; la ranas de otros jugadores no se pueden seleccionar.
2. Pulsa una **casilla destino** para moverla allí. Vale cualquier casilla del mapa salvo las ocupadas por otra rana o por una cigüeña (también valen vegetación, agua o nenúfares). Si el destino no es válido se muestra el aviso y la rana sigue seleccionada para probar otra casilla.
3. Para **pasar turno** sin mover la rana, pulsa su propia casilla.
4. Pulsa `Esc` para cancelar la selección.

Al moverse, la rana cambia de sector si cruza de cuadrante y el panel muestra su sector actual (`Sin sector` si queda fuera de todos los cuadrantes). Cuando el último jugador con rana ha movido se muestra «Todas las ranas han movido: ya puedes pulsar Finalizar oleada.» y el botón se habilita. Arrastrar sobre el mapa sigue desplazando la vista; un arrastre no cuenta como clic.

### Movimiento de las cigüeñas

Cada cigüeña muestra en el mapa una **previsualización** de su próximo movimiento: las casillas por las que pasará y su destino aparecen oscurecidas con el color de su tipo en transparencia (el destino, más marcado). Al pulsar **Finalizar oleada**, las cigüeñas recorren exactamente ese camino.

- Cada cigüeña da hasta **3 pasos en cruz** intentando avanzar recta en la dirección en la que mira. Si tiene un obstáculo delante, intenta rodearlo con un paso lateral por un lado (elegido al azar); si tampoco puede, prueba el otro lado; si ambos están bloqueados, se queda quieta ese turno.
- Son obstáculo las casillas de terreno **Vegetación**, las **fichas de vegetación** y las demás **cigüeñas** (dos cigüeñas nunca comparten casilla).
- El **agua profunda** se vuela por zonas: entrar cuesta 1 movimiento y salir cuesta 1; las casillas de agua profunda seguidas se sobrevuelan gratis, así que un lago de cualquier tamaño se cruza con 2 movimientos. Si el turno termina sobre agua profunda, la cigüeña se desliza hasta la orilla lejana y en el siguiente turno sale y sigue moviéndose.
- Si una cigüeña sale por un **borde del mapa**, reaparece por el borde contrario en la misma fila o columna; si esa casilla está ocupada, aparece en la casilla libre más cercana de ese borde.
- En esta fase las cigüeñas no tienen objetivos: no persiguen ranas, nidos ni vegetación ni se detienen a interactuar. La visión de 3 casillas en los 8 lados queda reservada para las reglas de cada tipo.
- Las cigüeñas pueden terminar su movimiento sobre la casilla de una rana (la sobrevuelan); las ranas no pueden moverse a una casilla ocupada por una cigüeña. Las interacciones entre ambas quedan para fases posteriores.

### Cómo aparecen las cigüeñas

Los sectores son los cuadrantes del mapa. Cada cigüeña nueva se coloca de forma individual:

1. Se elige al azar un **sector** entre los que tienen casillas de spawn libres.
2. Dentro de ese sector se elige al azar una **casilla de spawn libre**.
3. Se roba la **carta superior del mazo**: su tipo se asigna a la cigüeña y la carta sale del mazo.
4. La cigüeña mira hacia dentro del mapa según su casilla (borde más cercano; en empates, prioridad horizontal; en el centro exacto, norte). El triángulo de su imagen apunta en esa dirección y se encaja en la celda sin deformarse.
5. Pueden aparecer varias cigüeñas en el mismo sector, pero nunca dos en la misma casilla, aunque hayan aparecido en estaciones distintas.

Las casillas de spawn fuera de cualquier cuadrante no se usan. Si no hay casillas libres suficientes para todas las cigüeñas de la estación, aparecen las que caben y se muestra un aviso.

### Cómo aparecen las ranas

Al empezar la partida se coloca una rana por jugador:

1. Se baraja al azar el orden de los jugadores; ese es el orden de aparición de las ranas.
2. Cada rana elige al azar un **cuadrante** entre los que tienen algún nenúfar libre.
3. Dentro de ese cuadrante se elige al azar un **nenúfar libre**.
4. Nunca hay dos ranas en el mismo nenúfar (sí pueden compartir cuadrante si tiene varios nenúfares). Un nenúfar con marcador de spawn también sirve, y los nenúfares fuera de cualquier cuadrante se ignoran.
5. Si no quedan nenúfares libres, aparecen las ranas que caben y se muestra un aviso.

La ficha de cada rana es un círculo turquesa con el número del jugador (1–N). El orden de la lista del panel es el de aparición, que no tiene por qué coincidir con el orden de los jugadores.

### Vista y salida

- Rueda del ratón: zoom en el punto del cursor.
- Arrastrar sobre el mapa: desplazar la vista.
- Doble clic sobre el mapa o botón **Encajar**: centrar el mapa.
- Botones `−` y `+`: alejar y acercar.
- Botón **⚙ Ajustes**: abre los ajustes de vista de la partida.
- **Elegir otro mapa:** pide confirmación para abandonar la partida actual y vuelve al paso de selección de mapa.

### Ajustes de vista

El botón **⚙ Ajustes** abre un diálogo que cambia solo cómo ves el mapa en el modo juego; la plantilla no se modifica y el editor conserva siempre sus colores.

- **Fondo de calco:** activa o desactiva **Mostrar fondo**, ajusta la **Intensidad** de 0 a 100 % y usa **Restablecer fondo** para volver a los valores de la plantilla. Si el mapa no tiene imagen de fondo, estos controles aparecen desactivados con un aviso.
- **Colores de terrenos:** cada uno de los 6 terrenos (Agua poco profunda, Agua profunda, Vegetación, Nenúfar, Tierra y Nidos de huevos) tiene su selector de color y un botón **Restablecer** para volver al color original. El marcador de spawn no cambia.
- **Elementos del mapa:** casillas para mostrar u ocultar la **Cuadrícula**, los **Sectores (líneas y nombres)**, los **Campos de aparición de cigüeñas**, las **Cigüeñas**, las **Ranas** y la **Vegetación**. Ocultar algo solo cambia lo que se ve: la partida sigue colocando cigüeñas, ranas y vegetación y el panel las sigue contando. **Restablecer elementos** vuelve a mostrarlos todos.
- **Restablecer todo:** vuelve a los colores del catálogo, a la visibilidad e intensidad del fondo de la plantilla y a mostrar todos los elementos del mapa.
- Los cambios se ven al instante. Al cerrar el diálogo con **Aplicar**, ×, `Esc` o clic fuera se guardan en este navegador y se recuperan al volver a entrar en **Jugar**.
- **Elegir otro mapa** no borra estos ajustes: son preferencias de vista, no de la partida.

La partida no se guarda en el navegador: si recargas la página o vuelves a la pantalla de inicio, se pierde el progreso de la partida. Los ajustes de vista sí se conservan.

## 12. Problemas frecuentes

**La página está en blanco o aparece “No se pudo iniciar el editor” o “No se pudo iniciar el modo juego”.**
Abre el proyecto con un servidor local, no con `file://`, y revisa la consola.

**No se puede guardar y aparece un aviso de espacio.**
La imagen de fondo o la biblioteca ocupan demasiado. Reduce la imagen, elimina plantillas o exporta el mapa a JSON.

**El fondo no se ve.**
Comprueba **Mostrar fondo**, sube la opacidad y revisa que la imagen se haya cargado.

**Un cuadrante no se puede mover o redimensionar.**
La nueva posición se solaparía con otro cuadrante o se saldría del mapa. La validación mostrará el motivo.

**Los atajos no responden.**
No se procesan mientras escribes en un campo o hay un diálogo abierto.

**En el modo juego no aparecen cigüeñas o aparecen menos de las previstas.**
El mapa puede no tener cuadrantes o casillas de spawn suficientes dentro de ellos. Revisa los avisos del paso **Preparar partida** y, si hace falta, vuelve al editor para añadir cuadrantes y casillas de spawn.

**En el modo juego no aparecen ranas o aparecen menos de las previstas.**
El mapa puede no tener nenúfares dentro de cuadrantes o tener menos nenúfares que jugadores. Revisa el dato **Nenúfares** y los avisos del paso **Preparar partida**; si hace falta, vuelve al editor para pintar nenúfares dentro de cuadrantes o reducir el número de jugadores.

**No se puede mover una rana o **Finalizar oleada** está deshabilitado.**
Solo puede mover la rana del jugador que marca **Turno de las ranas**. Una rana no puede ir a una casilla ocupada por otra rana o por una cigüeña; si el destino está libre y aun así no se mueve, pulsa primero su rana para seleccionarla. **Finalizar oleada** se habilita cuando todos los jugadores con rana han movido (o pasado turno) en la oleada.
