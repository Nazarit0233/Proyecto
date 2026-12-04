/* ==========================================================================
   productos.js · Catálogo de juguetes (productos.html)
   - Carga data/productos.json con una Promesa (fetch)
   - Muestra 10 productos por página como tarjetas (5 atributos)
   - Filtra por categoría (selector) y precio máximo (campo libre)
   - Pagina con números y flechas
   - Abre un sidebar con los 8 atributos del producto seleccionado
   ========================================================================== */
'use strict';

const URL_DATOS = 'data/productos.json';
const PRODUCTOS_POR_PAGINA = 10;

// Estado de la vista: se conserva al abrir y cerrar el sidebar
const estado = {
  todos: [],
  filtrados: [],
  pagina: 1,
  categoria: 'Todas',
  precioMax: null,
};

let elementoPrevio = null; // elemento que tenía el foco antes de abrir el sidebar

/* ---------- Utilidades ---------- */

function crear(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) {
    nodo.className = clase;
  }
  if (texto !== undefined) {
    nodo.textContent = texto;
  }
  return nodo;
}

// 45000 -> "$45.000"
function formatearPrecio(valor) {
  return '$' + String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/* ---------- Carga de datos con Promesa ---------- */

function cargarProductos() {
  return fetch(URL_DATOS).then((respuesta) => {
    if (!respuesta.ok) {
      throw new Error(`No se pudo leer ${URL_DATOS} (código ${respuesta.status})`);
    }
    return respuesta.json();
  });
}

/* ---------- Filtros ---------- */

function llenarCategorias() {
  const selector = document.getElementById('filtro-categoria');
  const categorias = [];

  estado.todos.forEach((producto) => {
    if (!categorias.includes(producto.categoria)) {
      categorias.push(producto.categoria);
    }
  });

  categorias.sort((a, b) => a.localeCompare(b, 'es'));
  categorias.forEach((categoria) => {
    const opcion = crear('option', '', categoria);
    opcion.value = categoria;
    selector.appendChild(opcion);
  });
}

function aplicarFiltros() {
  estado.filtrados = estado.todos.filter((producto) => {
    const coincideCategoria = estado.categoria === 'Todas' || producto.categoria === estado.categoria;
    const coincidePrecio = estado.precioMax === null || producto.precio <= estado.precioMax;
    return coincideCategoria && coincidePrecio;
  });
  estado.pagina = 1;
  renderizar();
}

function leerFiltros() {
  const categoria = document.getElementById('filtro-categoria').value;
  const textoPrecio = document.getElementById('filtro-precio').value.trim();

  estado.categoria = categoria;
  estado.precioMax = textoPrecio === '' ? null : Number(textoPrecio);
  aplicarFiltros();
}

function limpiarFiltros() {
  document.getElementById('filtro-categoria').value = 'Todas';
  document.getElementById('filtro-precio').value = '';
  estado.categoria = 'Todas';
  estado.precioMax = null;
  aplicarFiltros();
}

/* ---------- Renderizado de la lista ---------- */

function crearTarjeta(producto) {
  const tarjeta = crear('article', 'producto');

  const imagen = crear('img', 'producto__imagen');
  imagen.src = producto.imagen;
  imagen.alt = `Imagen de ${producto.nombre}`;
  imagen.width = 400;
  imagen.height = 300;
  imagen.loading = 'lazy';

  const cuerpo = crear('div', 'producto__cuerpo');
  cuerpo.appendChild(crear('h2', 'producto__nombre', producto.nombre));
  cuerpo.appendChild(crear('span', 'etiqueta', producto.categoria));
  cuerpo.appendChild(crear('p', 'producto__precio', formatearPrecio(producto.precio)));
  cuerpo.appendChild(crear('p', 'producto__edad', `Edad: ${producto.edad}`));

  const boton = crear('button', 'btn btn--outline', 'Ver detalle');
  boton.type = 'button';
  boton.setAttribute('aria-label', `Ver detalle de ${producto.nombre}`);
  boton.addEventListener('click', () => abrirDetalle(producto.id));
  cuerpo.appendChild(boton);

  tarjeta.appendChild(imagen);
  tarjeta.appendChild(cuerpo);
  return tarjeta;
}

function renderizarLista() {
  const lista = document.getElementById('lista');
  lista.replaceChildren();

  if (estado.filtrados.length === 0) {
    lista.appendChild(crear('p', 'mensaje-vacio',
      'No encontramos juguetes con esos filtros. Prueba con otra categoría o un precio mayor.'));
    return;
  }

  const inicio = (estado.pagina - 1) * PRODUCTOS_POR_PAGINA;
  const visibles = estado.filtrados.slice(inicio, inicio + PRODUCTOS_POR_PAGINA);

  visibles.forEach((producto) => {
    lista.appendChild(crearTarjeta(producto));
  });
}

function renderizarResumen() {
  const resumen = document.getElementById('resumen');
  const total = estado.filtrados.length;

  if (total === 0) {
    resumen.textContent = '0 juguetes encontrados.';
    return;
  }

  const inicio = (estado.pagina - 1) * PRODUCTOS_POR_PAGINA;
  const fin = Math.min(inicio + PRODUCTOS_POR_PAGINA, total);
  resumen.textContent = `Mostrando ${inicio + 1} a ${fin} de ${total} juguetes.`;
}

/* ---------- Paginación ---------- */

function crearBotonPagina(texto, pagina, opciones = {}) {
  const boton = crear('button', 'paginacion__boton', texto);
  boton.type = 'button';

  if (opciones.etiqueta) {
    boton.setAttribute('aria-label', opciones.etiqueta);
  }
  if (opciones.actual) {
    boton.setAttribute('aria-current', 'page');
  }
  if (opciones.deshabilitado) {
    boton.disabled = true;
  } else {
    boton.addEventListener('click', () => irAPagina(pagina));
  }
  return boton;
}

function renderizarPaginacion() {
  const contenedor = document.getElementById('paginacion');
  contenedor.replaceChildren();

  const totalPaginas = Math.ceil(estado.filtrados.length / PRODUCTOS_POR_PAGINA);
  if (totalPaginas === 0) {
    return;
  }

  contenedor.appendChild(crearBotonPagina('<', estado.pagina - 1, {
    etiqueta: 'Página anterior',
    deshabilitado: estado.pagina === 1,
  }));

  for (let numero = 1; numero <= totalPaginas; numero++) {
    contenedor.appendChild(crearBotonPagina(String(numero), numero, {
      etiqueta: `Página ${numero}`,
      actual: numero === estado.pagina,
    }));
  }

  contenedor.appendChild(crearBotonPagina('>', estado.pagina + 1, {
    etiqueta: 'Página siguiente',
    deshabilitado: estado.pagina === totalPaginas,
  }));
}

function irAPagina(pagina) {
  estado.pagina = pagina;
  renderizar();
  document.getElementById('resumen').scrollIntoView({ block: 'start' });
}

function renderizar() {
  renderizarResumen();
  renderizarLista();
  renderizarPaginacion();
}

/* ---------- Sidebar de detalle (8 atributos) ---------- */

function agregarDato(lista, termino, valor) {
  lista.appendChild(crear('dt', '', termino));
  lista.appendChild(crear('dd', '', valor));
}

function abrirDetalle(id) {
  const producto = estado.todos.find((item) => item.id === id);
  if (!producto) {
    return;
  }

  const contenido = document.getElementById('detalle-contenido');
  contenido.replaceChildren();

  // 1. Imagen
  const imagen = crear('img', 'sidebar__imagen');
  imagen.src = producto.imagen;
  imagen.alt = `Imagen de ${producto.nombre}`;
  imagen.width = 400;
  imagen.height = 300;
  contenido.appendChild(imagen);

  // 2. Nombre
  contenido.appendChild(crear('h3', 'sidebar__nombre', producto.nombre));

  // 3 a 8. Categoría, precio, edad, descripción, material y stock / marca
  const datos = crear('dl', 'detalle-lista');
  agregarDato(datos, 'Categoría', producto.categoria);
  agregarDato(datos, 'Precio', formatearPrecio(producto.precio));
  agregarDato(datos, 'Edad recomendada', producto.edad);
  agregarDato(datos, 'Descripción', producto.descripcion);
  agregarDato(datos, 'Material', producto.material);
  agregarDato(datos, 'Stock y marca', `${producto.stock} unidades · ${producto.marca}`);
  contenido.appendChild(datos);

  elementoPrevio = document.activeElement;

  const panel = document.getElementById('detalle');
  panel.classList.add('abierto');
  panel.setAttribute('aria-hidden', 'false');
  document.getElementById('overlay').classList.add('abierto');
  document.body.classList.add('sidebar-abierto');
  document.getElementById('detalle-cerrar').focus();
}

function cerrarDetalle() {
  const panel = document.getElementById('detalle');
  if (!panel.classList.contains('abierto')) {
    return;
  }

  panel.classList.remove('abierto');
  panel.setAttribute('aria-hidden', 'true');
  document.getElementById('overlay').classList.remove('abierto');
  document.body.classList.remove('sidebar-abierto');

  // Vuelve al botón que abrió el detalle, sin perder la página ni los filtros
  if (elementoPrevio && document.contains(elementoPrevio)) {
    elementoPrevio.focus();
  }
}

/* ---------- Eventos ---------- */

function iniciarEventos() {
  const formulario = document.getElementById('form-filtros');
  const campoPrecio = document.getElementById('filtro-precio');

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    leerFiltros();
  });

  document.getElementById('limpiar-filtros').addEventListener('click', limpiarFiltros);

  // El precio solo admite números
  campoPrecio.addEventListener('input', () => {
    campoPrecio.value = campoPrecio.value.replace(/\D/g, '');
  });

  document.getElementById('detalle-cerrar').addEventListener('click', cerrarDetalle);
  document.getElementById('detalle-cerrar-pie').addEventListener('click', cerrarDetalle);
  document.getElementById('overlay').addEventListener('click', cerrarDetalle);

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      cerrarDetalle();
    }
  });
}

function mostrarErrorDeCarga(error) {
  console.error(error);
  const lista = document.getElementById('lista');
  lista.replaceChildren(crear('p', 'mensaje-vacio mensaje-vacio--error',
    'No pudimos cargar los juguetes. Abre el sitio con un servidor local ' +
    '(Live Server de VS Code o "python -m http.server") y recarga la página.'));
  document.getElementById('resumen').textContent = '';
}

/* ---------- Inicio ---------- */

function iniciarCatalogo() {
  iniciarEventos();

  cargarProductos()
    .then((productos) => {
      estado.todos = productos;
      estado.filtrados = productos;
      llenarCategorias();
      renderizar();
    })
    .catch(mostrarErrorDeCarga);
}

document.addEventListener('DOMContentLoaded', iniciarCatalogo);
