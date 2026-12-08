/* ==========================================================================
   valor.js · Propuesta de valor (valor.html)
   - Guía por edad: un objeto con los datos y un selector que actualiza el DOM
   - Checklist: un arreglo de ítems con casillas y total del presupuesto
   ========================================================================== */
'use strict';

/* ---------- Datos ---------- */

// Objeto con las recomendaciones de cada rango de edad
const guiaPorEdad = {
  '0-12m': {
    etiqueta: '0 a 12 meses',
    buscar: [
      'Texturas suaves y variadas para explorar con las manos y la boca.',
      'Colores contrastantes y sonidos suaves.',
      'Piezas grandes, de una sola unidad y con bordes redondeados.',
      'Materiales lavables y libres de BPA.',
    ],
    evitar: [
      'Piezas que quepan dentro de un rollo de papel higiénico: son un riesgo de asfixia.',
      'Cuerdas o cintas largas.',
      'Pilas de botón sin tapa asegurada con tornillo.',
      'Pinturas o acabados que se descascaren.',
    ],
    ejemplos: ['Pelota sensorial', 'Libro de tela', 'Cubos apilables', 'Muñeco de tela'],
  },
  '1-3': {
    etiqueta: '1 a 3 años',
    buscar: [
      'Juguetes de apilar, encajar y arrastrar que trabajen la motricidad.',
      'Madera o plástico resistente y sin astillas.',
      'Etiqueta con la edad recomendada del fabricante.',
      'Juegos simples de causa y efecto.',
    ],
    evitar: [
      'Piezas pequeñas que se desprendan.',
      'Imanes pequeños sueltos.',
      'Globos de látex sin supervisión.',
      'Bordes cortantes o puntas.',
    ],
    ejemplos: ['Bloques de madera', 'Mesa de actividades', 'Carrito de arrastre', 'Encajable de formas'],
  },
  '3-5': {
    etiqueta: '3 a 5 años',
    buscar: [
      'Juegos simbólicos que fomenten el lenguaje y la imaginación.',
      'Rompecabezas con pocas piezas grandes.',
      'Materiales de arte con etiqueta de atóxico.',
      'Instrumentos musicales simples.',
    ],
    evitar: [
      'Juegos con piezas diminutas si en el aula hay niños menores.',
      'Imanes pequeños y pilas de botón al alcance.',
      'Pinturas o plastilinas sin etiqueta de atóxico.',
      'Juguetes con proyectiles o partes que salgan disparadas.',
    ],
    ejemplos: ['Set de cocina', 'Rompecabezas 24 pzs', 'Xilófono infantil', 'Plastilina atóxica'],
  },
  '5-8': {
    etiqueta: '5 a 8 años',
    buscar: [
      'Juegos de reglas y de estrategia sencilla.',
      'Kits de construcción y de creatividad.',
      'Retos que desafíen sin frustrar.',
      'Etiqueta de seguridad y edad mínima del fabricante.',
    ],
    evitar: [
      'Juguetes sin etiquetado de seguridad.',
      'Herramientas reales o con filo.',
      'Imanes de alta potencia.',
      'Baterías recargables sin supervisión de un adulto.',
    ],
    ejemplos: ['Casita de muñecas', 'Caballete de dibujo', 'Kit de doctor', 'Supermercado de juguete'],
  },
};

// Arreglo de objetos con los ítems del checklist
const itemsChecklist = [
  { id: 'bloques', nombre: 'Bloques de madera', precio: 45000 },
  { id: 'pelotas', nombre: 'Pelotas sensoriales', precio: 18000 },
  { id: 'libros', nombre: 'Libros de tela', precio: 25000 },
  { id: 'mesa', nombre: 'Mesa de actividades', precio: 135000 },
  { id: 'instrumentos', nombre: 'Instrumentos musicales', precio: 52000 },
];

// Productos cargados desde el catálogo cuando el usuario solicita recomendaciones.
let productosDisponibles = [];
let productosYaCargados = false;

// Rangos de edad expresados en meses para poder compararlos con el catálogo.
const rangosEdad = {
  '0-12m': { minimo: 0, maximo: 12 },
  '1-3': { minimo: 12, maximo: 36 },
  '3-5': { minimo: 36, maximo: 60 },
  '5-8': { minimo: 60, maximo: 96 },
};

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

/* ---------- Sección principal: guía por edad ---------- */

function llenarEdades() {
  const selector = document.getElementById('edad');
  Object.keys(guiaPorEdad).forEach((clave) => {
    const opcion = crear('option', '', guiaPorEdad[clave].etiqueta);
    opcion.value = clave;
    selector.appendChild(opcion);
  });
}

function crearBloque(titulo, clase, elementos) {
  const bloque = crear('article', `card guia__bloque guia__bloque--${clase}`);
  bloque.appendChild(crear('h3', '', titulo));

  const lista = crear('ul', 'lista-simple');
  elementos.forEach((texto) => {
    lista.appendChild(crear('li', '', texto));
  });
  bloque.appendChild(lista);
  return bloque;
}

// Convierte edades como "6-18 meses" o "1-3 años" a meses.
function convertirEdadAMeses(texto) {
  const coincidencia = texto.toLowerCase().match(/(\d+)\s*-\s*(\d+)\s*(meses?|años?)/);
  if (!coincidencia) return null;

  const factor = coincidencia[3].startsWith('año') ? 12 : 1;
  return {
    minimo: Number(coincidencia[1]) * factor,
    maximo: Number(coincidencia[2]) * factor,
  };
}

function buscarProductosPorEdad(clave) {
  const rangoSeleccionado = rangosEdad[clave];
  return productosDisponibles.filter((producto) => {
    const rangoProducto = convertirEdadAMeses(producto.edad);
    if (!rangoProducto) return false;

    // Se recomienda el juguete si su rango de uso se cruza con la edad elegida.
    return rangoProducto.minimo < rangoSeleccionado.maximo &&
           rangoProducto.maximo > rangoSeleccionado.minimo;
  });
}

function crearTarjetaRecomendada(producto) {
  const tarjeta = crear('article', 'producto');

  const imagen = crear('img', 'producto__imagen');
  imagen.src = producto.imagen;
  imagen.alt = `Imagen de ${producto.nombre}`;
  imagen.loading = 'lazy';
  imagen.width = 400;
  imagen.height = 300;

  const cuerpo = crear('div', 'producto__cuerpo');
  cuerpo.appendChild(crear('h3', 'producto__nombre', producto.nombre));
  cuerpo.appendChild(crear('span', 'etiqueta', producto.categoria));
  cuerpo.appendChild(crear('p', 'producto__precio', formatearPrecio(producto.precio)));
  cuerpo.appendChild(crear('p', 'producto__edad', `Edad recomendada: ${producto.edad}`));
  cuerpo.appendChild(crear('p', '', producto.descripcion));

  tarjeta.appendChild(imagen);
  tarjeta.appendChild(cuerpo);
  return tarjeta;
}

function mostrarProductosRecomendados(clave) {
  const seccion = document.getElementById('guia-productos');
  const lista = document.getElementById('guia-productos-lista');
  const productos = buscarProductosPorEdad(clave);

  lista.replaceChildren();
  seccion.hidden = false;

  if (productos.length === 0) {
    lista.appendChild(crear('p', 'mensaje-vacio',
      'No encontramos productos para este rango de edad.'));
    return;
  }

  productos.forEach((producto) => {
    lista.appendChild(crearTarjetaRecomendada(producto));
  });
}

async function mostrarGuia() {
  const clave = document.getElementById('edad').value;
  const resultado = document.getElementById('guia-resultado');
  const vacio = document.getElementById('guia-vacio');
  const seccionProductos = document.getElementById('guia-productos');
  const listaProductos = document.getElementById('guia-productos-lista');
  const boton = document.getElementById('ver-recomendaciones');

  if (clave === '' || !guiaPorEdad[clave]) {
    vacio.textContent = 'Selecciona una edad antes de ver las recomendaciones.';
    vacio.hidden = false;
    return;
  }

  resultado.replaceChildren();
  listaProductos.replaceChildren();
  seccionProductos.hidden = true;
  vacio.textContent = 'Estamos buscando los juguetes adecuados para esta edad...';
  vacio.hidden = false;
  boton.disabled = true;
  boton.textContent = 'Cargando...';

  try {
    // El archivo del catálogo se consulta la primera vez que se pulsa el botón.
    // Después se reutilizan los datos guardados para evitar solicitudes repetidas.
    if (!productosYaCargados) {
      const respuesta = await fetch('data/productos.json');
      if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
      }
      productosDisponibles = await respuesta.json();
      productosYaCargados = true;
    }

    const datos = guiaPorEdad[clave];
    resultado.appendChild(crearBloque('Qué buscar', 'buscar', datos.buscar));
    resultado.appendChild(crearBloque('Qué evitar', 'evitar', datos.evitar));
    mostrarProductosRecomendados(clave);
    vacio.hidden = true;
  } catch (error) {
    console.error('No fue posible cargar los productos:', error);
    vacio.textContent = 'No se pudieron cargar los productos. Abre el proyecto mediante Live Server o un servidor local y vuelve a intentarlo.';
    vacio.hidden = false;
  } finally {
    boton.disabled = false;
    boton.textContent = 'Ver recomendaciones';
  }
}

// Al cambiar la edad no se consulta el catálogo todavía.
// Se espera a que el usuario presione el botón de recomendaciones.
function limpiarRecomendacionesPorCambio() {
  const resultado = document.getElementById('guia-resultado');
  const productos = document.getElementById('guia-productos');
  const vacio = document.getElementById('guia-vacio');
  const clave = document.getElementById('edad').value;

  resultado.replaceChildren();
  document.getElementById('guia-productos-lista').replaceChildren();
  productos.hidden = true;
  vacio.textContent = clave
    ? 'Presiona «Ver recomendaciones» para consultar los juguetes adecuados para esta edad.'
    : 'Selecciona una edad para ver las recomendaciones.';
  vacio.hidden = false;
}

/* ---------- Sección secundaria: checklist y presupuesto ---------- */

function pintarChecklist() {
  const contenedor = document.getElementById('lista-checklist');

  itemsChecklist.forEach((item) => {
    const fila = crear('div', 'checklist__item');

    const etiqueta = crear('label');
    etiqueta.htmlFor = `item-${item.id}`;

    const casilla = crear('input');
    casilla.type = 'checkbox';
    casilla.id = `item-${item.id}`;
    casilla.value = item.id;
    casilla.addEventListener('change', calcularTotal);

    etiqueta.appendChild(casilla);
    etiqueta.appendChild(document.createTextNode(item.nombre));

    fila.appendChild(etiqueta);
    fila.appendChild(crear('span', 'checklist__precio', formatearPrecio(item.precio)));
    contenedor.appendChild(fila);
  });
}

function calcularTotal() {
  let total = 0;
  let cantidad = 0;

  itemsChecklist.forEach((item) => {
    const casilla = document.getElementById(`item-${item.id}`);
    if (casilla.checked) {
      total += item.precio;
      cantidad++;
    }
  });

  document.getElementById('total').textContent = formatearPrecio(total);

  let texto = 'Ningún juguete seleccionado';
  if (cantidad === 1) {
    texto = '1 juguete seleccionado';
  } else if (cantidad > 1) {
    texto = `${cantidad} juguetes seleccionados`;
  }
  document.getElementById('cantidad-items').textContent = texto;
}

/* ---------- Inicio ---------- */

function iniciarValor() {
  llenarEdades();
  pintarChecklist();
  calcularTotal();

  const selector = document.getElementById('edad');
  const boton = document.getElementById('ver-recomendaciones');

  // Cambiar el selector no muestra recomendaciones; el usuario debe pulsar el botón.
  boton.addEventListener('click', mostrarGuia);
  selector.addEventListener('change', limpiarRecomendacionesPorCambio);
  document.getElementById('calcular-total').addEventListener('click', calcularTotal);
}

document.addEventListener('DOMContentLoaded', iniciarValor);
