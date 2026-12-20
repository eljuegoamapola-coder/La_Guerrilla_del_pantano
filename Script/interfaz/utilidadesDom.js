/**
 * Pequeñas ayudas para construir DOM sin framework.
 */

/**
 * @typedef {Object} OpcionesElemento
 * @property {string|string[]} [clase]
 * @property {string} [texto]
 * @property {string} [html]
 * @property {string} [titulo]
 * @property {string} [tipo]
 * @property {string|number} [valor]
 * @property {string|number} [min]
 * @property {string|number} [max]
 * @property {string|number} [step]
 * @property {string} [placeholder]
 * @property {string} [id]
 * @property {string} [name]
 * @property {string} [ariaLabel]
 * @property {boolean} [checked]
 * @property {boolean} [disabled]
 * @property {boolean} [readOnly]
 * @property {Record<string,string>} [dataset]
 * @property {Record<string,string>} [atributos]
 * @property {Record<string,(evento:Event)=>void>} [on]
 */

/**
 * Crea un elemento HTML y le aplica opciones.
 * @param {string} etiqueta
 * @param {OpcionesElemento} [opciones]
 * @param {...(Node|string|number|null|undefined)} hijos
 * @returns {HTMLElement}
 */
export function crear(etiqueta, opciones = {}, ...hijos) {
  const elemento = document.createElement(etiqueta);

  if (opciones.clase) {
    const clases = (Array.isArray(opciones.clase) ? opciones.clase : [opciones.clase])
      .flatMap((valor) => String(valor).split(/\s+/))
      .filter(Boolean);
    elemento.classList.add(...clases);
  }

  if (opciones.texto !== undefined) {
    elemento.textContent = String(opciones.texto);
  }

  if (opciones.html !== undefined) {
    elemento.innerHTML = opciones.html;
  }

  if (opciones.titulo) {
    elemento.title = opciones.titulo;
  }

  if (opciones.tipo) {
    elemento.type = opciones.tipo;
  }

  if (opciones.valor !== undefined) {
    if ('value' in elemento) {
      elemento.value = String(opciones.valor);
    } else {
      elemento.setAttribute('value', String(opciones.valor));
    }
  }

  if (opciones.min !== undefined) {
    elemento.setAttribute('min', String(opciones.min));
  }

  if (opciones.max !== undefined) {
    elemento.setAttribute('max', String(opciones.max));
  }

  if (opciones.step !== undefined) {
    elemento.setAttribute('step', String(opciones.step));
  }

  if (opciones.placeholder) {
    elemento.setAttribute('placeholder', opciones.placeholder);
  }

  if (opciones.id) {
    elemento.id = opciones.id;
  }

  if (opciones.name) {
    elemento.setAttribute('name', opciones.name);
  }

  if (opciones.ariaLabel) {
    elemento.setAttribute('aria-label', opciones.ariaLabel);
  }

  if (opciones.checked) {
    elemento.checked = true;
  }

  if (opciones.disabled) {
    elemento.disabled = true;
  }

  if (opciones.readOnly) {
    elemento.readOnly = true;
  }

  if (opciones.dataset) {
    for (const [clave, valor] of Object.entries(opciones.dataset)) {
      elemento.dataset[clave] = valor;
    }
  }

  if (opciones.atributos) {
    for (const [clave, valor] of Object.entries(opciones.atributos)) {
      elemento.setAttribute(clave, valor);
    }
  }

  if (opciones.on) {
    for (const [evento, manejador] of Object.entries(opciones.on)) {
      elemento.addEventListener(evento, manejador);
    }
  }

  for (const hijo of hijos) {
    if (hijo === null || hijo === undefined || hijo === false) {
      continue;
    }

    elemento.append(hijo instanceof Node ? hijo : document.createTextNode(String(hijo)));
  }

  return elemento;
}

/**
 * Vacía un contenedor.
 * @param {HTMLElement} elemento
 */
export function vaciar(elemento) {
  while (elemento.firstChild) {
    elemento.removeChild(elemento.firstChild);
  }
}

/**
 * Crea una opción de select.
 * @param {string} valor
 * @param {string} texto
 * @param {boolean} seleccionada
 */
export function opcion(valor, texto, seleccionada = false) {
  const elemento = crear('option', { valor, texto });
  elemento.selected = seleccionada;
  return elemento;
}

/**
 * Muestra u oculta un elemento.
 * @param {HTMLElement} elemento
 * @param {boolean} visible
 */
export function visibilidad(elemento, visible) {
  elemento.hidden = !visible;
}

/**
 * Indica si el foco está en un control donde se escribe texto.
 * Los checkboxes, rangos y botones no bloquean los atajos del editor.
 * @param {EventTarget|null} objetivo
 * @returns {boolean}
 */
export function esCampoDeTexto(objetivo) {
  if (!(objetivo instanceof HTMLElement)) {
    return false;
  }

  if (objetivo.isContentEditable || objetivo.matches('textarea, select')) {
    return true;
  }

  if (objetivo instanceof HTMLInputElement) {
    return ![
      'checkbox',
      'radio',
      'range',
      'color',
      'file',
      'button',
      'submit',
      'reset',
    ].includes(objetivo.type);
  }

  return false;
}
