/* ==========================================================================
   contacto.js · Validaciones del formulario de contacto (index.html)
   - Nombre y apellidos: solo letras, máximo 20 caracteres
   - Correo: formato válido
   - Teléfono: solo números (7 a 10 dígitos)
   - Descripción: obligatoria
   Si todo es válido: guarda el mensaje en localStorage (arreglo de objetos),
   oculta el formulario y muestra el mensaje de gracias.
   ========================================================================== */
'use strict';

// Letras (con tildes y ñ), permitiendo un espacio entre palabras: "María José"
const LETRAS = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
const REGEX_NOMBRE = new RegExp(`^[${LETRAS}]+(?: [${LETRAS}]+)*$`);
const REGEX_CARACTERES_NO_PERMITIDOS_NOMBRE = new RegExp(`[^${LETRAS} ]`, 'g');
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_NUMEROS = /^\d+$/;

const CLAVE_MENSAJES = 'minimundo_mensajes'; // clave de localStorage

const MAX_NOMBRE = 20;
const MIN_TELEFONO = 7;
const MAX_TELEFONO = 10;

/* ---------- Funciones de validación: devuelven el mensaje de error o '' ---------- */

function validarNombre(valor, etiqueta) {
  const texto = valor.trim();
  if (texto === '') {
    return `Escribe tu ${etiqueta}.`;
  }
  if (!REGEX_NOMBRE.test(texto)) {
    return `El ${etiqueta} solo puede tener letras.`;
  }
  if (texto.length > MAX_NOMBRE) {
    return `El ${etiqueta} puede tener máximo ${MAX_NOMBRE} caracteres.`;
  }
  return '';
}

function validarCorreo(valor) {
  const texto = valor.trim();
  if (texto === '') {
    return 'Escribe tu correo.';
  }
  if (!REGEX_CORREO.test(texto)) {
    return 'Ingresa un correo válido, por ejemplo nombre@correo.com.';
  }
  return '';
}

function validarTelefono(valor) {
  const texto = valor.trim();
  if (texto === '') {
    return 'Escribe tu teléfono.';
  }
  if (!REGEX_NUMEROS.test(texto)) {
    return 'El teléfono solo puede tener números.';
  }
  if (texto.length < MIN_TELEFONO || texto.length > MAX_TELEFONO) {
    return `El teléfono debe tener de ${MIN_TELEFONO} a ${MAX_TELEFONO} dígitos.`;
  }
  return '';
}

function validarDescripcion(valor) {
  return valor.trim() === '' ? 'Cuéntanos qué necesitas para tu guardería.' : '';
}

/* ---------- Almacenamiento local (localStorage) ---------- */

// Devuelve el arreglo de mensajes guardados; si no hay nada o está dañado, un arreglo vacío
function leerMensajes() {
  try {
    const guardado = localStorage.getItem(CLAVE_MENSAJES);
    const mensajes = guardado ? JSON.parse(guardado) : [];
    return Array.isArray(mensajes) ? mensajes : [];
  } catch (error) {
    return [];
  }
}

// Agrega un mensaje al arreglo y lo guarda. Devuelve el total, o null si no se pudo guardar
function guardarMensaje(mensaje) {
  try {
    const mensajes = leerMensajes();
    mensajes.push(mensaje);
    localStorage.setItem(CLAVE_MENSAJES, JSON.stringify(mensajes));
    return mensajes.length;
  } catch (error) {
    return null; // almacenamiento bloqueado o lleno: el formulario sigue funcionando
  }
}

/* ---------- Campos del formulario ---------- */

const campos = [
  { id: 'nombre', validar: (v) => validarNombre(v, 'nombre'), limpiar: (v) => v.replace(REGEX_CARACTERES_NO_PERMITIDOS_NOMBRE, '') },
  { id: 'apellidos', validar: (v) => validarNombre(v, 'apellido'), limpiar: (v) => v.replace(REGEX_CARACTERES_NO_PERMITIDOS_NOMBRE, '') },
  { id: 'correo', validar: validarCorreo },
  { id: 'telefono', validar: validarTelefono, limpiar: (v) => v.replace(/\D/g, '').slice(0, MAX_TELEFONO) },
  { id: 'descripcion', validar: validarDescripcion },
];

function mostrarError(campo, mensaje) {
  const input = document.getElementById(campo.id);
  const contenedor = input.closest('.campo');
  const zonaError = document.getElementById(`error-${campo.id}`);

  zonaError.textContent = mensaje;
  contenedor.classList.toggle('campo--invalido', mensaje !== '');
  if (mensaje !== '') {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
}

function validarCampo(campo) {
  const input = document.getElementById(campo.id);
  const mensaje = campo.validar(input.value);
  mostrarError(campo, mensaje);
  return mensaje === '';
}

/* ---------- Inicio ---------- */

function iniciarFormulario() {
  const formulario = document.getElementById('form-contacto');
  const gracias = document.getElementById('gracias');
  const textoGracias = document.getElementById('gracias-texto');
  const textoGuardado = document.getElementById('gracias-guardado');
  const botonOtro = document.getElementById('otro-mensaje');

  if (!formulario) {
    return;
  }

  // Eventos de texto: impide caracteres no permitidos y valida al salir del campo
  campos.forEach((campo) => {
    const input = document.getElementById(campo.id);

    input.addEventListener('input', () => {
      if (campo.limpiar) {
        const limpio = campo.limpiar(input.value);
        if (limpio !== input.value) {
          input.value = limpio;
        }
      }
      // Si ya mostraba un error, lo actualiza mientras se escribe
      if (input.getAttribute('aria-invalid') === 'true') {
        validarCampo(campo);
      }
    });

    input.addEventListener('blur', () => validarCampo(campo));
  });

  // Evento de envío: valida todos los campos
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();

    let primerInvalido = null;
    campos.forEach((campo) => {
      const esValido = validarCampo(campo);
      if (!esValido && primerInvalido === null) {
        primerInvalido = document.getElementById(campo.id);
      }
    });

    if (primerInvalido !== null) {
      primerInvalido.focus();
      return;
    }

    const nombre = document.getElementById('nombre').value.trim();

    // Guarda el mensaje en el navegador como un objeto dentro de un arreglo
    const total = guardarMensaje({
      nombre,
      apellidos: document.getElementById('apellidos').value.trim(),
      correo: document.getElementById('correo').value.trim(),
      telefono: document.getElementById('telefono').value.trim(),
      descripcion: document.getElementById('descripcion').value.trim(),
      fecha: new Date().toISOString(),
    });
    textoGuardado.textContent = total === null
      ? 'No pudimos guardar el mensaje en este navegador.'
      : `Mensajes guardados en este navegador: ${total}.`;

    textoGracias.textContent = `Recibimos tu mensaje, ${nombre}, y te responderemos pronto.`;
    formulario.hidden = true;
    gracias.hidden = false;
    gracias.focus();
  });

  // Permite enviar otro mensaje: limpia el formulario y lo muestra de nuevo
  botonOtro.addEventListener('click', () => {
    formulario.reset();
    campos.forEach((campo) => mostrarError(campo, ''));
    gracias.hidden = true;
    formulario.hidden = false;
    document.getElementById('nombre').focus();
  });
}

document.addEventListener('DOMContentLoaded', iniciarFormulario);
