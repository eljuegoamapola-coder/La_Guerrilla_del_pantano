# Pruebas manuales

## Preparación

```bash
cd "Ruta del proyecto"
python3 -m http.server 8000
```

Abrir `http://localhost:8000/main.html` en un navegador de escritorio. Usar una ventana de al menos 1280 × 800 para comprobar el diseño completo.

## Lista de comprobación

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
```

Comprueban pintado inmutable, relleno, cuadrantes, solapes, cobertura, spawns, serialización, la plantilla de ejemplo y el historial.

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
