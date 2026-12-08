# MiniMundo · Juguetes y productos para guarderías

Proyecto Final de **Desarrollo de aplicaciones web** · Institución Universitaria Antonio José Camacho
Línea de desarrollo **3.14: Juguetes o productos para guarderías**

**Autor:** Santiago Nazarit Viera
**Entrega:** Proyecto final · Repositorio: <https://github.com/Nazarit0233/Proyecto>

---

## 1. Descripción del proyecto

MiniMundo es un sitio web estático que presenta el perfil de un emprendedor que vende juguetes y productos para guarderías. El sitio permite conocer su biografía, contactarlo para un nuevo proyecto, explorar un catálogo de productos con filtros y paginación, y consultar una guía de juguetes seguros por edad.

La maquetación completa de todas las vistas está en [`docs/maquetacion.pdf`](docs/maquetacion.pdf).

### Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 semántico | Estructura de las páginas (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`) |
| CSS3 | Estilos con clases y selectores, modelo de caja, Flexbox y Grid |
| JavaScript | Manipulación del DOM, funciones, arreglos y objetos, ciclos, condicionales, eventos y Promesas |

---

## 2. Descripción de las vistas

El sitio tiene tres vistas, enlazadas desde la barra de navegación.

| Vista | Archivo | Descripción |
|---|---|---|
| **Home** | `index.html` | Presentación del perfil, biografía, redes sociales y formulario de contacto con testimonios |
| **Proyectos** | `productos.html` | Catálogo de juguetes con filtros, paginación y panel lateral de detalle |
| **Propuesta de valor** | `valor.html` | Guía de juguetes seguros por edad y checklist de presupuesto para equipar una guardería |

### Mapa de navegación

```
                 ┌──────────────────────┐
                 │  Propuesta de valor  │
                 └──────────▲───────────┘
                            │
┌────────────────┐   ┌──────┴─────────┐   ┌──────────────┐
│ Home           │──▶│ Listado de     │──▶│ Detalle      │
│ (con contacto) │   │ productos      │   │ (sidebar)    │
└────────────────┘   └────────────────┘   └──────────────┘
```

---

## 3. Requerimientos por vista

### 3.1 Home (`index.html`)

**Presentación y biografía**

- Header con logo o nombre del sitio.
- Navbar con enlaces a las demás secciones y vistas.
- Banner de presentación con el título de la página y la descripción del perfil.
- Imagen representativa del perfil.
- Dos botones de llamado a la acción (CTA): *Ver proyectos* y *Contacto*.
- Sección de biografía con mínimo 3 elementos (formación, experiencia e intereses).
- Sección de redes sociales con mínimo 2 redes.
- Footer con información de resumen.

**Formulario de contacto o nuevo proyecto**

- Campos: nombre, apellidos, correo, teléfono y descripción del proyecto (`textarea`).
- Botón de enviar.
- Mensaje de agradecimiento al diligenciar el formulario.
- Cada mensaje válido se guarda en el navegador con `localStorage` (arreglo de objetos con nombre, apellidos, correo, teléfono, descripción y fecha).
- Mínimo 5 testimonios.
- Validaciones:

| Campo | Regla |
|---|---|
| Nombre y apellidos | Solo letras, máximo 20 caracteres |
| Correo | Formato de correo válido |
| Teléfono | Solo números, de 7 a 10 dígitos |
| Todos los campos | Obligatorios |

### 3.2 Proyectos (`productos.html`)

- Título de la página.
- La lista carga inicialmente los **10 primeros** productos y el resto se consulta con la paginación.
- Cada producto se muestra como una **tarjeta** con 5 atributos: imagen, nombre, categoría, precio y edad recomendada.
- Cada tarjeta tiene un botón **Ver detalle** que abre un **sidebar** con los 8 atributos: los 5 anteriores más descripción, material y stock o marca.
- Sección de filtros con **2 atributos**:
  - **Categoría**, mediante un selector.
  - **Precio máximo**, mediante un campo de texto.
- Botones **Filtrar** y **Limpiar filtros**.

### 3.3 Propuesta de valor (`valor.html`)

- Título de la página.
- **Sección principal:** guía por edad. El usuario elige un rango de edad y se muestra qué buscar, qué evitar y ejemplos de juguetes.
- **Sección secundaria:** checklist para equipar una guardería. El usuario marca ítems y se calcula el presupuesto estimado.
- Footer.

---

## 4. Características de las partes del sistema

| Parte | Características |
|---|---|
| **Estructura (HTML)** | Etiquetas semánticas, formularios con `label` asociados a cada campo, tablas y listas donde corresponde |
| **Estilos (CSS)** | Archivo `css/styles.css` aparte, estilos por clases reutilizables (`.btn`, `.card`, `.section`), modelo de caja, Flexbox para barras y botones, Grid para tarjetas y paginación |
| **Contacto (JS)** | `js/contacto.js` valida cada campo con eventos y expresiones regulares, muestra errores bajo el campo, guarda cada mensaje válido en `localStorage` y muestra el mensaje de agradecimiento |
| **Catálogo (JS)** | `js/productos.js` carga los productos desde `data/productos.json` con una **Promesa** (`fetch`), pinta las tarjetas, filtra el arreglo, pagina de 10 en 10 y carga el detalle en el sidebar |
| **Propuesta de valor (JS)** | `js/valor.js` usa un objeto con los datos por edad y un arreglo con los ítems del checklist, y actualiza el DOM con eventos de selector y casillas |
| **Datos** | `data/productos.json` con 28 productos (6 categorías), cada uno con 8 atributos; el 8.º atributo del detalle combina `stock` y `marca` |

### Modelo de datos de un producto

```json
{
  "id": 1,
  "imagen": "img/bloques-madera.svg",
  "nombre": "Bloques de madera",
  "categoria": "Didácticos",
  "precio": 45000,
  "edad": "1-3 años",
  "descripcion": "Set de 50 piezas de colores.",
  "material": "Madera certificada",
  "stock": 12,
  "marca": "Madera Viva"
}
```

---

## 5. Procedimiento para poner en funcionamiento el proyecto

### Requisitos

- Un navegador web actualizado (Chrome, Edge o Firefox).
- Opcional: [Visual Studio Code](https://code.visualstudio.com/) con la extensión *Live Server*, o Python 3 instalado.

### Pasos

1. **Clonar el repositorio**

   ```bash
   git clone https://github.com/Nazarit0233/Proyecto.git
   cd Proyecto
   ```

2. **Iniciar un servidor local.** Es necesario porque `productos.html` carga `data/productos.json` con `fetch`, y los navegadores bloquean esa petición si el archivo se abre directo con `file://`.

   - Con VS Code: clic derecho sobre `index.html` y *Open with Live Server*.
   - Con Python:

     ```bash
     python -m http.server 8000
     ```

3. **Abrir el sitio** en el navegador: `http://localhost:8000/index.html` (o la dirección que muestre Live Server).

4. **Navegar** con la barra superior entre *Inicio*, *Proyectos*, *Propuesta de valor* y *Contacto*.

5. **Ver los mensajes guardados** del formulario: en el navegador abrir las herramientas de desarrollo (`F12`), pestaña *Application* (o *Almacenamiento*), *Local Storage*, clave `minimundo_mensajes`.

También se puede publicar con **GitHub Pages** (*Settings → Pages → Deploy from a branch*), que sirve los archivos por HTTP y permite que el catálogo cargue sin servidor local.

---

## 6. Estructura del repositorio

```
.
├── index.html              Home: presentación, biografía y contacto
├── productos.html          Listado, filtros, paginación y sidebar
├── valor.html              Propuesta de valor
├── css/
│   └── styles.css
├── js/
│   ├── contacto.js         Validaciones del formulario
│   ├── productos.js        Lista, filtros, paginación y detalle
│   └── valor.js            Guía por edad y checklist
├── data/
│   └── productos.json
├── img/                    Ilustraciones de productos, perfil y avatares (SVG)
├── docs/
│   ├── maquetacion.pdf     Maquetación de todas las vistas
│   └── presentacion.pdf    Presentación final del proyecto
└── Readme.md
```

---

## 7. Estado del proyecto

- [x] Maquetación de todas las vistas (`docs/maquetacion.pdf`)
- [x] README
- [x] Home y formulario de contacto
- [x] Vista de proyectos con filtros, paginación y sidebar
- [x] Vista de propuesta de valor
- [x] Guardado de mensajes del formulario con `localStorage`
- [x] Presentación final (`docs/presentacion.pdf`)

### Notas

- Los productos, los testimonios y las imágenes son datos de ejemplo para la demostración.
- El formulario de contacto valida los datos, guarda el mensaje en el `localStorage` del navegador y muestra el mensaje de agradecimiento, pero no envía un correo real porque el sitio es estático. Los datos guardados solo se ven en el navegador donde se escribieron.

---

## 8. Cambios de la última semana

| Área | Cambio |
|---|---|
| **Maquetación** | Se terminó `docs/maquetacion.pdf` con la línea de diseño, el mapa de navegación y las 3 vistas |
| **Estilos** | `css/styles.css` con variables de color y tipografía, clases `.btn`, `.card`, `.section`, Flexbox, Grid y diseño adaptable a móvil |
| **Home** | `index.html` con banner, navbar, biografía, redes sociales, formulario de contacto, 5 testimonios y footer |
| **Formulario** | `js/contacto.js`: validación de nombre, apellidos, correo y teléfono, errores bajo cada campo y mensaje de agradecimiento |
| **Almacenamiento** | Los mensajes válidos se guardan en `localStorage` como un arreglo de objetos |
| **Catálogo** | `productos.html` y `js/productos.js`: carga con Promesa, 10 tarjetas por página, filtros por categoría (selector) y precio máximo, paginación y sidebar con los 8 atributos |
| **Datos** | `data/productos.json` con 28 productos en 6 categorías |
| **Propuesta de valor** | `valor.html` y `js/valor.js`: guía de juguetes seguros por edad y checklist con presupuesto |
| **Accesibilidad** | Enlace para saltar al contenido, foco visible, etiquetas en los campos, sidebar que se cierra con Escape y respeto al movimiento reducido |
| **Documentación** | README actualizado y presentación final en `docs/presentacion.pdf` |
