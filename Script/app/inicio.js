/**
 * Pantalla de inicio de La Guerrilla del pantano.
 *
 * «Crear mapa» abre el editor de mapas y «Jugar» abre el modo juego.
 */

const RUTA_EDITOR = './main.html';
const RUTA_JUEGO = './juego.html';

const botonCrearMapa = document.getElementById('btn-crear-mapa');
const botonJugar = document.getElementById('btn-jugar');

if (!botonCrearMapa) {
  throw new Error('Falta el elemento #btn-crear-mapa en index.html');
}

if (!botonJugar) {
  throw new Error('Falta el elemento #btn-jugar en index.html');
}

botonCrearMapa.addEventListener('click', () => {
  window.location.assign(RUTA_EDITOR);
});

botonJugar.addEventListener('click', () => {
  window.location.assign(RUTA_JUEGO);
});
