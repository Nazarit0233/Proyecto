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

function mostrarGuia() {
  const clave = document.getElementById('edad').value;
  const resultado = document.getElementById('guia-resultado');
  const vacio = document.getElementById('guia-vacio');

  resultado.replaceChildren();

  if (clave === '' || !guiaPorEdad[clave]) {
    vacio.hidden = false;
    return;
  }

  const datos = guiaPorEdad[clave];
  vacio.hidden = true;
  resultado.appendChild(crearBloque('Qué buscar', 'buscar', datos.buscar));
  resultado.appendChild(crearBloque('Qué evitar', 'evitar', datos.evitar));
  resultado.appendChild(crearBloque('Ejemplos', 'ejemplos', datos.ejemplos));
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

  document.getElementById('edad').addEventListener('change', mostrarGuia);
  document.getElementById('ver-recomendaciones').addEventListener('click', mostrarGuia);
  document.getElementById('calcular-total').addEventListener('click', calcularTotal);
}

document.addEventListener('DOMContentLoaded', iniciarValor);
