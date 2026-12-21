# Decisiones técnicas

## ADR-001 — JavaScript vanilla con módulos ES

**Decisión:** usar HTML, CSS y JavaScript sin frameworks ni paso de compilación.

**Motivo:** el alcance es un editor y un modo juego locales pequeños, y la prioridad es que el código sea fácil de abrir, entender y modificar. Los módulos ES permiten separar responsabilidades sin introducir dependencias.

**Consecuencia:** hace falta un servidor local para ejecutar el proyecto. Se documenta `python3 -m http.server`.

## ADR-002 — Canvas para el mapa

**Decisión:** dibujar la cuadrícula, los terrenos, el fondo, los cuadrantes y los spawns en un `<canvas>`; usar un segundo canvas para hover y previsualizaciones.

**Motivo:** un mapa de 100 × 100 implica 10 000 casillas. Manipular 10 000 nodos DOM para pintar sería más costoso y complicaría el zoom y el fondo de calco.

**Consecuencia:** la lógica de dibujo se concentra en `interfaz/lienzo/` y hay que gestionar DPR, cámara y repintado. A cambio, el rendimiento y el control visual son mejores.

## ADR-003 — Documento inmutable e historial por referencias

**Decisión:** las reglas del dominio devuelven un documento nuevo. El historial guarda los documentos anteriores por referencia.

**Motivo:** permite deshacer y rehacer sin clonar todo el mapa en cada trazo. Las partes no modificadas se comparten.

**Consecuencia:** las acciones deben respetar la inmutabilidad y no modificar arrays existentes.

## ADR-004 — Número de spawn por cuadrante

**Decisión:** el número de grupo de cigüeña se edita manualmente en el cuadrante; las casillas de spawn heredan ese número.

**Motivo:** el usuario indicó que el número pertenece al grupo/cuadrante y que la asignación es manual. Simplifica el modelo y evita repetir el dato en cada casilla.

**Consecuencia:** un mismo cuadrante no puede tener dos grupos distintos. Si el juego lo requiere, se añadirá un número opcional por celda manteniendo la herencia del cuadrante.

## ADR-005 — Cuadrantes manuales con cobertura completa

**Decisión:** los cuadrantes se dibujan a mano y la validación exige cubrir todo el mapa sin solapes. Se añade una generación automática de rejilla como ayuda.

**Motivo:** el mapa físico se divide de forma irregular, pero la plantilla debe quedar completa para que cada casilla pertenezca a un cuadrante.

**Consecuencia:** el usuario debe ajustar los rectángulos hasta que la cobertura sea completa. El panel muestra el porcentaje, las casillas pendientes y los solapes, y el canvas los resalta.

## ADR-006 — Fondo de calco embebido

**Decisión:** la imagen de fondo se reduce, se convierte a data URL y se guarda dentro de la plantilla.

**Motivo:** una plantilla exportada debe poder abrirse en otro navegador sin depender de rutas locales.

**Consecuencia:** el JSON puede crecer varios cientos de KB. Se limita el tamaño de la imagen y se avisa si el almacenamiento local no tiene espacio.

## ADR-007 — localStorage + JSON

**Decisión:** autoguardado de la sesión y biblioteca en `localStorage`; exportación e importación de JSON para compartir y archivar.

**Motivo:** no hay backend y el usuario quiere plantillas reutilizables. El JSON es el formato de intercambio; `localStorage` da comodidad durante la edición.

**Consecuencia:** las plantillas de la biblioteca solo existen en ese navegador y puerto hasta que se exportan.

## ADR-008 — Sin ejes exteriores

**Decisión:** no se dibujan reglas de coordenadas en los bordes; las coordenadas aparecen en la barra de estado al pasar el cursor.

**Motivo:** el usuario prefirió una cuadrícula limpia.

**Consecuencia:** la orientación se apoya en el hover y en las etiquetas de cuadrante.

## ADR-009 — Paneles pesados con actualización diferida

**Decisión:** el canvas se repinta en cada cambio, pero los paneles de cuadrantes, propiedades, fondo y validación se actualizan con retardo de 120 ms.

**Motivo:** pintar arrastrando genera muchos estados por segundo. Reconstruir formularios y recalcular la validación en cada píxel degradaría la experiencia.

**Consecuencia:** los paneles pueden mostrar información con una fracción de segundo de retraso durante un trazo. Al soltar, se actualizan.

## ADR-010 — Pruebas de dominio sin navegador

**Decisión:** mantener las reglas en módulos puros que se puedan importar desde Node para probar creación, pintado, cobertura, spawns, serialización e historial.

**Motivo:** la lógica del juego no debe depender del DOM. Esto facilita detectar regresiones y prepara la futura lógica de turnos.

**Consecuencia:** la interfaz se comprueba manualmente en el navegador; la lógica se puede probar con scripts de Node. Las reglas del modo juego siguen el mismo principio y reciben un generador aleatorio inyectable para que las pruebas sean deterministas.

## ADR-011 — Identificador de spawn por casilla (N.M)

**Decisión:** cada casilla de spawn se identifica con el número de cuadrante (su posición en la lista) y un número de casilla incremental dentro de ese cuadrante, mostrado como `N.M`.

**Motivo:** el usuario necesita identificar cada punto de aparición de forma única para la partida. El número de casilla se guarda en la casilla; el de cuadrante se calcula por orden en la lista.

**Consecuencia:** el número de casilla se asigna con `máximo + 1` al pintar y se puede editar (1–999, sin duplicados por cuadrante). Al crear, mover o eliminar cuadrantes se reconcilia la numeración.

## ADR-012 — El spawn como capa superpuesta

**Decisión:** el spawn de cigüeña deja de ser un terreno y pasa a ser un marcador superpuesto. La casilla conserva su terreno en `mapa.terrenos` y, si tiene spawn, se marca en `mapa.casillasSpawn` (booleano) con su número en `mapa.numerosCasillaSpawn`.

**Motivo:** el usuario quiere que una casilla con spawn siga siendo lo que era antes (agua, tierra, vegetación…) y que el spawn sea una doble función encima del suelo. Mezclarlo con el terreno impedía conservar el suelo y complicaba la futura lógica de movimiento.

**Consecuencia:** pintar un terreno no afecta al spawn y marcar o quitar un spawn no afecta al terreno. El borrador quita primero el spawn y, si no lo hay, devuelve la casilla al terreno base. El esquema sube a la versión 3; al migrar plantillas antiguas, cada `spawn_ciguena` dentro de `terrenos` se convierte en capa y su suelo se restaura con el `terrenoBase` del mapa (no hay forma de recuperar el terreno original).

## ADR-013 — Pantalla de inicio separada del editor y del modo juego

**Decisión:** la entrada del proyecto es `index.html` con dos opciones: **Crear mapa** abre `main.html` y **Jugar** abre `juego.html`. Cada destino tiene su propio HTML, composición y arranque.

**Motivo:** el editor ya funcionaba como aplicación independiente y el modo juego necesita otro flujo y otro estado. Mantenerlos en páginas separadas evita mezclar herramientas de edición con la partida y conserva el editor sin cambios funcionales.

**Consecuencia:** la navegación entre inicio, editor y modo juego se hace con rutas relativas (`index.html`, `main.html`, `juego.html`). El modo juego reutiliza `layout.css`, `componentes.css`, el lienzo y la sincronización del fondo, pero añade `juego.css` y su propia composición.

## ADR-014 — Mapa de solo lectura y partida sin persistencia

**Decisión:** el modo juego usa el documento de mapa elegido como referencia de solo lectura y guarda la partida únicamente en memoria (`Script/estado/almacenPartida.js`). No escribe la partida ni las plantillas en `localStorage` ni modifica la sesión o la biblioteca del editor; las preferencias de vista tienen su propia clave (ver ADR-018).

**Motivo:** jugar no debe alterar la plantilla guardada ni el borrador del editor, y todavía no hay reglas para guardar o continuar partidas. Un almacén en memoria es suficiente para esta fase y evita mezclar estado de partida con las claves de plantillas.

**Consecuencia:** al recargar `juego.html` o volver a la pantalla de inicio se pierde la partida en curso. Si en el futuro se añade guardado de partidas, deberá usar un almacén separado y no reutilizar las claves de la sesión del editor ni de la biblioteca.

## ADR-015 — Reglas de partida puras con aleatorio inyectable

**Decisión:** las reglas de estaciones, oleadas y apariciones viven en `Script/dominio/reglas/partida.js` como funciones puras. Reciben una función `aleatorio` opcional (por defecto `Math.random`) y devuelven objetos nuevos junto con un aviso opcional. `Script/utilidades/aleatorio.js` aporta un generador determinista para las pruebas.

**Motivo:** la colocación de cigüeñas depende del azar y debe poder probarse de forma reproducible sin navegador, respetando la separación entre dominio e interfaz.

**Consecuencia:** las pruebas pueden fijar una semilla y comprobar siempre la misma colocación, el reparto por sectores y la saturación. En producción el comportamiento es aleatorio con `Math.random`.

## ADR-016 — Aparición por sector y después por casilla

**Decisión:** cada cigüeña elige primero un sector (cuadrante) al azar entre los que tienen casillas de spawn libres y después una casilla libre al azar dentro de ese sector. Se actualiza la ocupación tras cada cigüeña, nunca se repite casilla entre estaciones y se ignora el spawn fuera de cuadrantes. Si no caben todas las cigüeñas de la estación, aparecen las que caben y se avisa.

**Motivo:** es la regla acordada para repartir las apariciones entre cuadrantes sin impedir que varias cigüeñas coincidan en el mismo sector.

**Consecuencia:** los sectores sin casillas libres dejan de participar en el sorteo y la colocación puede saturarse en mapas con pocas casillas de spawn, como la plantilla de ejemplo de 16 × 16. Las cigüeñas nuevas se añaden a la lista existente sin mover las anteriores.

## ADR-017 — «Finalizar oleada» siempre habilitado en esta fase

**Decisión:** el botón **Finalizar oleada** permanece habilitado durante toda la partida porque todavía no existen fichas ni movimiento de jugadores.

**Motivo:** la condición de finalización de oleada depende de los jugadores y aún no se ha definido. Deshabilitar el botón por una regla inventada bloquearía el avance y la comprobación de estaciones y apariciones.

**Consecuencia:** al finalizar la oleada 3 se abre la estación siguiente y se sortean sus cigüeñas. Cuando se implementen los jugadores habrá que definir y aplicar la condición para habilitar el botón.

## ADR-018 — Ajustes de vista como overrides persistentes solo del modo juego

**Decisión:** el modo juego ofrece un diálogo **Ajustes de vista** con visibilidad e intensidad del fondo de calco y color de los 6 terrenos. Los ajustes se aplican solo en el dibujado de `juego.html` como overrides de los valores de la plantilla y del catálogo, se normalizan en `dominio/reglas/preferenciasVista.js` y se guardan en `localStorage['guerrilla-pantano:preferencias-vista']` al cerrar el diálogo.

**Motivo:** el usuario quiere ver el fondo con distinta intensidad y cambiar cómo ve cada tipo de casilla sin alterar la plantilla ni el editor. Guardarlos en una clave propia permite recordarlos entre sesiones sin tocar la sesión o la biblioteca.

**Consecuencia:** el editor conserva siempre sus colores y su fondo originales. Las funciones de dibujo `dibujarTerrenos` y `dibujarFondo` aceptan overrides opcionales; el estado del renderizador incluye `coloresTerreno` y `fondoVista` solo en el modo juego. El marcador de spawn no es personalizable en esta fase. Los ajustes de vista sobreviven a **Elegir otro mapa** y a recargar `juego.html`, pero la partida en sí sigue sin guardarse.

## ADR-019 — Vegetación inicial en capa de partida

**Decisión:** la vegetación de la partida se guarda en `partida.vegetaciones` (no en `mapa.terrenos`) y se coloca una sola vez al crear la partida: 3 fichas en cada sector impar (cuadrante 1, 3, 5...) y 4 en cada sector par, elegidas al azar sobre casillas de terreno `tierra` del cuadrante que no tengan marcador de spawn y sin repetir casilla. Se dibuja encima del terreno como ficha circular verde sin número, igual que las cigüeñas. Si un sector no tiene tierras libres suficientes, se colocan las que caben y se avisa por sector.

**Motivo:** el usuario definió que la vegetación solo aparece al iniciar la partida, con cuotas fijas por paridad de sector y solo sobre tierra, y que por ahora es solo visual. Mantenerla en una capa de partida no mezcla el estado del juego con la plantilla base ni la modifica, y permite más adelante aplicar reglas de movimiento o persistencia sobre `Partida.vegetaciones` sin cambiar el formato de las plantillas.

**Consecuencia:** el documento del mapa no se toca; la lista de vegetaciones se comparte sin cambios al avanzar oleadas. `crearPartida` añade `avisosVegetacion` (avisos de saturación por sector) y la preparación muestra «Vegetación al inicio» y avisa por cada sector sin tierras libres suficientes. Las pruebas pueden reproducir la colocación con `crearAleatorio(semilla)`.

## ADR-020 — Nombres obligatorios de jugadores en la preparación

**Decisión:** el paso **Preparar partida** pide un nombre de 1 a 24 caracteres por cada jugador en campos vacíos por defecto y no inicia la partida si alguno está vacío: muestra un aviso integrado en la tarjeta y enfoca el primer campo vacío. Los nombres se guardan en `partida.nombresJugadores` y se muestran en una sección **Jugadores** del panel durante la partida. El dominio los valida con `validarNombresJugadores` y los normaliza con `normalizarNombresJugadores`; se permiten nombres repetidos y los espacios exteriores se recortan. Los campos conservan lo escrito al cambiar el número de jugadores y al volver a elegir mapa.

**Motivo:** el usuario pidió indicar el nombre de cada jugador antes de iniciar la partida. Se eligen campos vacíos y obligatorios (en lugar de pre-rellenarlos) para que el nombre sea una elección explícita; el límite de 24 caracteres evita romper la lista del panel y el aviso con foco evita un diálogo modal innecesario. Los nombres repetidos se permiten porque ninguna regla actual depende de que sean únicos.

**Consecuencia:** `crearPartida` requiere el tercer argumento `nombres`; las pruebas deben pasarlo. Los nombres viven solo en memoria junto con la partida (no se persisten) y servirán de base para las futuras fichas, turnos y puntuaciones. La lista se conserva al avanzar oleadas porque `finalizarOleada` comparte el campo sin modificarlo.

## ADR-021 — Ranas de los jugadores sobre nenúfares al iniciar la partida

**Decisión:** al iniciar la partida se coloca una rana por jugador en `partida.ranas` (`{id, jugador, x, y, sector}`). El orden de aparición de los jugadores se baraja al azar; cada rana elige un cuadrante al azar entre los que tienen algún nenúfar libre y un nenúfar libre al azar dentro de él, sin repetir nenúfar. Solo cuentan los nenúfares (`mapa.terrenos === 'nenufar'`) dentro de cuadrantes; un nenúfar con marcador de spawn sí puede recibir rana y los nenúfares fuera de cuadrante se ignoran. Si no caben todas, se colocan las que caben y se devuelve un aviso en `avisosRanas`. Las ranas se dibujan como fichas circulares turquesa (`#16a085`) numeradas con el número de jugador y se listan en el panel en la sección **Ranas en el mapa** en orden de aparición.

**Motivo:** el usuario definió que las ranas aparecen desde el principio de la partida, una por jugador, en un nenúfar de un cuadrante aleatorio y en orden aleatorio sin repetir nenúfar. Se sigue el mismo patrón de sorteo que las cigüeñas (cuadrante uniforme entre los válidos y después casilla uniforme) para que el reparto sea reproducible con semilla y consistente con el resto de apariciones. Se permite usar nenúfares con marcador de spawn y se avisa en lugar de bloquear cuando faltan nenúfares, igual que con cigüeñas y vegetación.

**Consecuencia:** `crearPartida` sortea las ranas antes de la vegetación y de las cigüeñas, por lo que cambia la secuencia de `aleatorio` y las colocaciones con semilla de las pruebas existentes se actualizan. `aparecerRanas` es idempotente y las ranas se conservan al avanzar oleadas porque `finalizarOleada` comparte la lista sin modificarla. La preparación muestra el total de nenúfares dentro de cuadrantes y avisa si faltan; las pruebas cubren la colocación, la saturación y la conservación.
