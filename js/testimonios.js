/* ==========================================================================
   testimonios.js · Testimonios de clientes (index.html)
   - Los 5 testimonios de ejemplo están escritos en el HTML.
   - El formulario "Deja tu testimonio" guarda cada testimonio nuevo en
     localStorage (arreglo de objetos).
   - Los testimonios guardados reemplazan a los de ejemplo, de modo que
     siempre se ven al menos 5 (mínimo exigido por los lineamientos).
   ========================================================================== */
'use strict';

const CLAVE_TESTIMONIOS = 'minimundo_testimonios'; // clave de localStorage
const MINIMO_VISIBLES = 5;
const MAXIMO_GUARDADOS = 20;

const LETRAS_T = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
const REGEX_NOMBRE_T = new RegExp(`^[${LETRAS_T}]+(?: [${LETRAS_T}]+)*$`);
const REGEX_NO_PERMITIDOS_T = new RegExp(`[^${LETRAS_T} ]`, 'g');

const MAX_NOMBRE_T = 20;
const MAX_CARGO_T = 40;
const MIN_COMENTARIO_T = 10;
const MAX_COMENTARIO_T = 200;

// Colores de los avatares con iniciales: [fondo, texto]
const COLORES_AVATAR = [
  ['#2A9D8F', '#FFF8EC'],
  ['#FF6B6B', '#264653'],
  ['#4D96FF', '#264653'],
  ['#FFC857', '#264653'],
  ['#264653', '#FFF8EC'],
];

let ejemplos = []; // testimonios de ejemplo leídos del HTML

/* ---------- Utilidades ---------- */

function crearT(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) {
    nodo.className = clase;
  }
  if (texto !== undefined) {
    nodo.textContent = texto;
  }
  return nodo;
}

function iniciales(nombre) {
  const palabras = nombre.trim().split(/\s+/);
  const primera = palabras[0].charAt(0);
  const segunda = palabras.length > 1 ? palabras[1].charAt(0) : '';
  return (primera + segunda).toUpperCase();
}

/* ---------- Almacenamiento local ---------- */

function leerTestimonios() {
  try {
    const guardado = localStorage.getItem(CLAVE_TESTIMONIOS);
    const lista = guardado ? JSON.parse(guardado) : [];
    return Array.isArray(lista) ? lista : [];
  } catch (error) {
    return [];
  }
}

// Devuelve true si se pudo guardar
function guardarTestimonios(lista) {
  try {
    localStorage.setItem(CLAVE_TESTIMONIOS, JSON.stringify(lista));
    return true;
  } catch (error) {
    return false;
  }
}

function borrarTestimonios() {
  try {
    localStorage.removeItem(CLAVE_TESTIMONIOS);
  } catch (error) {
    // sin almacenamiento disponible: no hay nada que borrar
  }
}

/* ---------- Testimonios de ejemplo (se leen del HTML, sin repetir los datos) ---------- */

function leerEjemplosDelHtml() {
  const filas = document.querySelectorAll('#lista-testimonios > li');
  return Array.from(filas).map((fila) => {
    const nombreYCargo = fila.querySelector('figcaption > span');
    const cargo = nombreYCargo.querySelector('.testimonio__cargo');
    return {
      nombre: nombreYCargo.firstChild.textContent.trim(),
      cargo: cargo ? cargo.textContent.trim() : '',
      comentario: fila.querySelector('blockquote p').textContent.trim(),
      avatar: fila.querySelector('figcaption img').getAttribute('src'),
    };
  });
}

/* ---------- Pintar la lista ---------- */

function crearTarjetaTestimonio(testimonio, posicion) {
  const item = document.createElement('li');
  const figura = crearT('figure', 'testimonio');

  const cita = document.createElement('blockquote');
  cita.appendChild(crearT('p', '', testimonio.comentario));

  const pie = document.createElement('figcaption');
  if (testimonio.avatar) {
    const imagen = document.createElement('img');
    imagen.src = testimonio.avatar;
    imagen.width = 48;
    imagen.height = 48;
    imagen.alt = '';
    pie.appendChild(imagen);
  } else {
    const colores = COLORES_AVATAR[posicion % COLORES_AVATAR.length];
    const avatar = crearT('span', 'testimonio__avatar', iniciales(testimonio.nombre));
    avatar.setAttribute('aria-hidden', 'true');
    avatar.style.background = colores[0];
    avatar.style.color = colores[1];
    pie.appendChild(avatar);
  }

  const datos = crearT('span', '', testimonio.nombre);
  if (testimonio.cargo) {
    datos.appendChild(crearT('span', 'testimonio__cargo', testimonio.cargo));
  }
  pie.appendChild(datos);

  figura.appendChild(cita);
  figura.appendChild(pie);
  item.appendChild(figura);
  return item;
}

// Los guardados van primero (el más reciente al inicio) y los ejemplos
// completan hasta llegar al mínimo de 5.
function pintarTestimonios() {
  const guardados = leerTestimonios().slice().reverse();
  const faltantes = Math.max(0, MINIMO_VISIBLES - guardados.length);
  const visibles = guardados.concat(ejemplos.slice(0, faltantes));

  const lista = document.getElementById('lista-testimonios');
  lista.replaceChildren();
  visibles.forEach((testimonio, posicion) => {
    lista.appendChild(crearTarjetaTestimonio(testimonio, posicion));
  });

  document.getElementById('restablecer-testimonios').hidden = guardados.length === 0;
}

/* ---------- Validación ---------- */

function validarNombreT(valor) {
  const texto = valor.trim();
  if (texto === '') return 'Escribe tu nombre.';
  if (!REGEX_NOMBRE_T.test(texto)) return 'El nombre solo puede tener letras.';
  if (texto.length > MAX_NOMBRE_T) return `El nombre puede tener máximo ${MAX_NOMBRE_T} caracteres.`;
  return '';
}

function validarCargoT(valor) {
  return valor.trim().length > MAX_CARGO_T ? `Máximo ${MAX_CARGO_T} caracteres.` : '';
}

function validarComentarioT(valor) {
  const texto = valor.trim();
  if (texto === '') return 'Escribe tu comentario.';
  if (texto.length < MIN_COMENTARIO_T) return `El comentario debe tener al menos ${MIN_COMENTARIO_T} caracteres.`;
  if (texto.length > MAX_COMENTARIO_T) return `El comentario puede tener máximo ${MAX_COMENTARIO_T} caracteres.`;
  return '';
}

const camposT = [
  { id: 'testimonio-nombre', validar: validarNombreT },
  { id: 'testimonio-cargo', validar: validarCargoT },
  { id: 'testimonio-comentario', validar: validarComentarioT },
];

function mostrarErrorT(campo, mensaje) {
  const input = document.getElementById(campo.id);
  document.getElementById(`error-${campo.id}`).textContent = mensaje;
  input.closest('.campo').classList.toggle('campo--invalido', mensaje !== '');
  if (mensaje !== '') {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
}

function validarCampoT(campo) {
  const mensaje = campo.validar(document.getElementById(campo.id).value);
  mostrarErrorT(campo, mensaje);
  return mensaje === '';
}

/* ---------- Inicio ---------- */

function iniciarTestimonios() {
  const formulario = document.getElementById('form-testimonio');
  if (!formulario) {
    return;
  }

  const estadoMensaje = document.getElementById('estado-testimonio');
  const botonRestablecer = document.getElementById('restablecer-testimonios');
  const campoNombre = document.getElementById('testimonio-nombre');

  ejemplos = leerEjemplosDelHtml();
  pintarTestimonios();

  // Solo letras en el nombre mientras se escribe; muestra el error al salir del campo
  campoNombre.addEventListener('input', () => {
    const limpio = campoNombre.value.replace(REGEX_NO_PERMITIDOS_T, '');
    if (limpio !== campoNombre.value) {
      campoNombre.value = limpio;
    }
  });

  camposT.forEach((campo) => {
    const input = document.getElementById(campo.id);
    input.addEventListener('blur', () => validarCampoT(campo));
    input.addEventListener('input', () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        validarCampoT(campo);
      }
    });
  });

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    estadoMensaje.textContent = '';

    let primerInvalido = null;
    camposT.forEach((campo) => {
      if (!validarCampoT(campo) && primerInvalido === null) {
        primerInvalido = document.getElementById(campo.id);
      }
    });
    if (primerInvalido !== null) {
      primerInvalido.focus();
      return;
    }

    const guardados = leerTestimonios();
    guardados.push({
      nombre: campoNombre.value.trim(),
      cargo: document.getElementById('testimonio-cargo').value.trim(),
      comentario: document.getElementById('testimonio-comentario').value.trim(),
      fecha: new Date().toISOString(),
    });

    const guardado = guardarTestimonios(guardados.slice(-MAXIMO_GUARDADOS));
    formulario.reset();

    if (guardado) {
      pintarTestimonios();
      estadoMensaje.textContent = '¡Gracias! Tu testimonio ya aparece en la lista.';
    } else {
      estadoMensaje.textContent = 'No pudimos guardar tu testimonio en este navegador.';
    }
  });

  botonRestablecer.addEventListener('click', () => {
    borrarTestimonios();
    pintarTestimonios();
    estadoMensaje.textContent = 'Volvimos a los testimonios de ejemplo.';
  });
}

document.addEventListener('DOMContentLoaded', iniciarTestimonios);
