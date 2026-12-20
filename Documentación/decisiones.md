# Decisiones técnicas

## ADR-001 — JavaScript vanilla con módulos ES

**Decisión:** usar HTML, CSS y JavaScript sin frameworks ni paso de compilación.

**Motivo:** el alcance es un editor local pequeño y la prioridad es que el código sea fácil de abrir, entender y modificar. Los módulos ES permiten separar responsabilidades sin introducir dependencias.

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

**Consecuencia:** la interfaz se comprueba manualmente en el navegador; la lógica se puede probar con scripts de Node.

## ADR-011 — Identificador de spawn por casilla (N.M)

**Decisión:** cada casilla de spawn se identifica con el número de cuadrante (su posición en la lista) y un número de casilla incremental dentro de ese cuadrante, mostrado como `N.M`.

**Motivo:** el usuario necesita identificar cada punto de aparición de forma única para la partida. El número de casilla se guarda en la casilla; el de cuadrante se calcula por orden en la lista.

**Consecuencia:** el número de casilla se asigna con `máximo + 1` al pintar y se puede editar (1–999, sin duplicados por cuadrante). Al crear, mover o eliminar cuadrantes se reconcilia la numeración.

## ADR-012 — El spawn como capa superpuesta

**Decisión:** el spawn de cigüeña deja de ser un terreno y pasa a ser un marcador superpuesto. La casilla conserva su terreno en `mapa.terrenos` y, si tiene spawn, se marca en `mapa.casillasSpawn` (booleano) con su número en `mapa.numerosCasillaSpawn`.

**Motivo:** el usuario quiere que una casilla con spawn siga siendo lo que era antes (agua, tierra, vegetación…) y que el spawn sea una doble función encima del suelo. Mezclarlo con el terreno impedía conservar el suelo y complicaba la futura lógica de movimiento.

**Consecuencia:** pintar un terreno no afecta al spawn y marcar o quitar un spawn no afecta al terreno. El borrador quita primero el spawn y, si no lo hay, devuelve la casilla al terreno base. El esquema sube a la versión 3; al migrar plantillas antiguas, cada `spawn_ciguena` dentro de `terrenos` se convierte en capa y su suelo se restaura con el `terrenoBase` del mapa (no hay forma de recuperar el terreno original).
