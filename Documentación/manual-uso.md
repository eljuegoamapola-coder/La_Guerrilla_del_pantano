# Manual de uso

## 1. Abrir el editor

Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Abre en el navegador:

```text
http://localhost:8000/main.html
```

No uses doble clic sobre `main.html`: el proyecto usa módulos ES y necesita un servidor local.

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

## 11. Problemas frecuentes

**La página está en blanco o aparece “No se pudo iniciar el editor”.**
Abre el proyecto con un servidor local, no con `file://`, y revisa la consola.

**No se puede guardar y aparece un aviso de espacio.**
La imagen de fondo o la biblioteca ocupan demasiado. Reduce la imagen, elimina plantillas o exporta el mapa a JSON.

**El fondo no se ve.**
Comprueba **Mostrar fondo**, sube la opacidad y revisa que la imagen se haya cargado.

**Un cuadrante no se puede mover o redimensionar.**
La nueva posición se solaparía con otro cuadrante o se saldría del mapa. La validación mostrará el motivo.

**Los atajos no responden.**
No se procesan mientras escribes en un campo o hay un diálogo abierto.
