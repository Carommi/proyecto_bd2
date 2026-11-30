const API_URL =
    window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.protocol === "file:"
        ? "http://localhost:3000"
        : "https://proyecto-bd2-eqrs.onrender.com";

// Elementos del DOM
const listaProductos = document.getElementById("listaProductos");
const formulario = document.getElementById("formularioProducto");
const productoId = document.getElementById("productoId");
const imagenUrlActual = document.getElementById("imagenUrlActual");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const imagenArchivo = document.getElementById("imagenArchivo");
const contenedorVistaPrevia = document.getElementById("contenedorVistaPrevia");
const vistaPreviaImagen = document.getElementById("vistaPreviaImagen");
const textoVistaPrevia = document.getElementById("textoVistaPrevia");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const tituloFormulario = document.getElementById("tituloFormulario");
const formContacto = document.getElementById("formularioContacto");
const contactoId = document.getElementById("contactoId");
const listaMensajes = document.getElementById("listaMensajes");


// Guardamos los productos en memoria para cargarlos fácilmente al editar

let productosMemoria = [];

// Imagen SVG por defecto cuando un producto aún no tiene image subida a Cloudinary

const IMAGEN_POR_DEFECTO =
    "data:image/svg+xml,utf8," +
    encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200' viewBox='0 0 200 200'><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='none' font-size='20'>No Image</text>
    
    <defs>
        <linearGradient id= "bg" x1 = "0" y1 = "0" x2 = "1" y2 = "1">
            <stop offset = "0%" stopColor="#0f172a"></stop>
            <stop offset = "100%" stopColor="#1e3a8a"></stop>
        </linearGradient>
    </defs>

    <rect width='200' height='200' fill='url(#bg)'/>
    <rect x ="135" y= "70" width="130" height="60" rx="10" fill="none" stroke="white" stroke-width="2"/>
    <rect x1 ="175" y1= "130" x2="255" y2="180" stroke="white" stroke-width="2" stroke-linecap="round"/>
    <line x1 ="200" y1= "160" x2="200" y2="180" stroke="white" stroke-width="4"/>
    <text x ="100" y= "120" font-family="Arial, sans-serif" font-size="16" fill="white">
        miTienda - Sin imagen
    </text>
   </svg>
`);

// Convertir un archivo seleccionado en <input type = "file" a cadena Base64>
function convertirArchivoABase64(archivo) {
    return new Promise((resolve, reject) => {
        const lector = new FileReader();
        lector.onload = () => resolve(lector.result);
        lector.onerror = (error) => reject(error);
        lector.readAsDataURL(archivo);
    })
}

// Mostrar vista inmediata cuando el usuario escoge una iamgen de su PC

// Mostrar vista previa cuando el usuario selecciona una imagen
if (imagenArchivo && vistaPreviaImagen && contenedorVistaPrevia) {
    imagenArchivo.addEventListener("change", async (e) => {
        const archivo = e.target.files[0];

        if (!archivo) {
            contenedorVistaPrevia.style.display = "none";
            return;
        }

        if (!archivo.type.startsWith("image/")) {
            alert("Selecciona un archivo de imagen válido.");
            imagenArchivo.value = "";
            contenedorVistaPrevia.style.display = "none";
            return;
        }

        if (archivo.size > 6 * 1024 * 1024) {
            alert("La imagen no puede superar los 6 MB.");
            imagenArchivo.value = "";
            contenedorVistaPrevia.style.display = "none";
            return;
        }

        try {
            const base64 = await convertirArchivoABase64(archivo);

            vistaPreviaImagen.src = base64;
            textoVistaPrevia.textContent = archivo.name;
            contenedorVistaPrevia.style.display = "flex";
        } catch (error) {
            console.error("Error al mostrar la imagen:", error);
            alert("No se pudo cargar la vista previa.");
        }
    });
}

// 1. Función para consultar los productos y mostrarlos en el DOM (READ)
async function cargarProductos() {
    if (!listaProductos) return;

    try {
        const respuesta = await fetch(`${API_URL}/productos`);
        const productos = await respuesta.json();
        productosMemoria = Array.isArray(productos) ? productos : []; // Guardar en memoria para editar

        listaProductos.innerHTML = "";

        if (productos.length === 0) {
            listaProductos.innerHTML = "<p style='color: #64748b;'>No hay productos registrados.</p>";
            return;
        }

        productosMemoria.forEach((producto) => {
            const elemento = document.createElement("div");
            elemento.classList.add("producto");

            const urlfoto = producto.imagen_url ? producto.imagen_url : IMAGEN_POR_DEFECTO;

            elemento.innerHTML = `
        <div>
            <img src = "${urlfoto}" alt = "${producto.nombre}" class="producto-imagen"/>
        </div>
        <div class ="producto-info">
         <div>
          <h3>${producto.nombre}</h3>
          <p class="producto-precio">Precio: $${producto.precio}</p>
          <p>Stock: ${producto.stock} unidades</p>
        </div>
        <div class="acciones">
          <button class="btn-editar" onclick="cargarEnFormulario(${producto.id}, '${producto.nombre}', ${producto.precio}, ${producto.stock})">Editar</button>
          <button class="btn-eliminar" onclick="eliminarProducto(${producto.id})">Eliminar</button>
        </div>
      </div>
    `;

            listaProductos.appendChild(elemento);
        });
    } catch (error) {
        console.error("Error al cargar productos:", error);
    }
}

// 2. Cargar datos del producto en el formulario para editar (UPDATE - Paso 1)
function cargarEnFormulario(id) {

    const producto = productosMemoria.find((p) => p.id === id);
    if (!producto) return;

    productoId.value = producto.id;
    nombreInput.value = producto.nombre;
    precioInput.value = producto.precio;
    stockInput.value = producto.stock;
    imagenUrlActual.value = producto.imagen_url || "";
    if (imagenArchivo) imagenArchivo.value = ""; // Limpiar input de archivo al editar

    if (producto.imagen_url && contenedorVistaPrevia) {
        vistaPreviaImagen.src = producto.imagen_url;
        textoVistaPrevia.textContent = "Imagen actual en Cloudinary (Elige otra si deseas cambiarla)";
        contenedorVistaPrevia.style.display = "flex";
    } else if (contenedorVistaPrevia) {
        contenedorVistaPrevia.style.display = "none";
    }

    tituloFormulario.textContent = "Editar Producto";
    btnGuardar.textContent = "Actualizar Producto";
    btnCancelar.style.display = "block";
    nombreInput.focus();
}

// Cancelar edición y restaurar formulario
function cancelarEdicion() {
    if (!formulario) return;
    formulario.reset();
    productoId.value = "";

    if (imagenUrlActual) imagenUrlActual.value = "";
    if (contenedorVistaPrevia) contenedorVistaPrevia.style.display = "none";
    tituloFormulario.textContent = "Registrar Producto";
    btnGuardar.textContent = "Guardar Producto";
    btnCancelar.style.display = "none";
}

if (btnCancelar) {
    btnCancelar.addEventListener("click", cancelarEdicion);
}

// 3. Guardar o Actualizar según si hay un ID seleccionado (CREATE o UPDATE)
if (formulario) {
    formulario.addEventListener("submit", async (event) => {
        event.preventDefault(); // Evitar que la página se recargue

        const id = productoId.value;
        const nombre = nombreInput.value;
        const precio = precioInput.value;
        const stock = stockInput.value;
        const imagen_url = imagenUrlActual ? imagenUrlActual.value : null;
        const archivoSeleccionado = imagenArchivo?.files[0];

        const textoOriginalBoton = btnGuardar.textContent;

        try {
            btnGuardar.disabled = true;
            btnGuardar.textContent = archivoSeleccionado ? "Subiendo imagen..." : "Guardando...";

            let imagenBase64 = null;
            if (archivoSeleccionado) {
                imagenBase64 = await convertirArchivoABase64(archivoSeleccionado);
            }
            const respuesta = await fetch(id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`, {
                method: id ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nombre,
                    precio,
                    stock,
                    imagen_url,
                    imagenBase64,
                }),
            });

            const datos = await respuesta.json();

            if (!respuesta.ok) {
                alert("Aviso: " + (datos.mensaje || "No se pudo guardar el producto."));
                return;
            }

            cancelarEdicion(); // Limpiar formulario y restaurar botones
            cargarProductos(); // Refrescar la lista en pantalla
        } catch (error) {
            console.error("Error al guardar el producto:", error);
            alert("Error de conexión con el servidor.");
        } finally {
            btnGuardar.disabled = false;
            btnGuardar.textContent = textoOriginalBoton;
        }
    });
}


// 4. Eliminar un producto (DELETE)
async function eliminarProducto(id) {
    const confirmar = confirm("¿Deseas eliminar este producto de la base de datos?");
    if (!confirmar) return;

    try {
        await fetch(`${API_URL}/productos/${id}`, {
            method: "DELETE",
        });

        // Si estábamos editando ese mismo producto, cancelamos la edición
        if (productoId.value == id) {
            cancelarEdicion();
        }

        cargarProductos(); // Refrescar la lista en pantalla
    } catch (error) {
        console.error("Error al eliminar producto:", error);
    }
}

// 5. Formulario de contacto
if (formContacto) {
    formContacto.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nombre = document.getElementById("nombre").value;
        const correo = document.getElementById("correo").value;
        const asunto = document.getElementById("asunto").value;
        const mensaje = document.getElementById("mensaje").value;

        try {
            const respuesta = await fetch(`${API_URL}/contacto`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre, email: correo, asunto, mensaje }),
            });

            const resultado = await respuesta.json();
            if (respuesta.ok) {
                alert(resultado.mensaje);
                formContacto.reset();
                cargarMensajes();
            } else {
                alert("Error: " + resultado.mensaje);
            }
        } catch (error) {
            console.error("Error al enviar el mensaje:", error);
            alert("No se pudo conectar con el servidor.");
        }
    });
}

// 6. Cargar y mostrar todos los mensajes en pantalla (READ)
async function cargarMensajes() {
    if (!listaMensajes) return;

    try {
        const respuesta = await fetch(`${API_URL}/contacto`);
        const mensajes = await respuesta.json();

        listaMensajes.innerHTML = "";

        if (mensajes.length === 0) {
            listaMensajes.innerHTML = "<p style='color: #64748b;'>No hay mensajes registrados.</p>";
            return;
        }

        mensajes.forEach((msj) => {
            const elemento = document.createElement("div");
            elemento.classList.add("mensaje");

            elemento.innerHTML = `
                <div class="mensaje-info">
                  <h3>${msj.nombre}</h3>
                  <p><strong>Correo:</strong> ${msj.correo}</p>
                  <p><strong>Asunto:</strong> ${msj.asunto}</p>
                  <p>${msj.mensaje}</p>
                </div>
                <div class="acciones">
                  <button class="btn-eliminar" onclick="eliminarMensaje(${msj.id})">Eliminar</button>
                </div>
            `;

            listaMensajes.appendChild(elemento);
        });
    } catch (error) {
        console.error("Error al cargar mensajes:", error);
    }
}

// 7. Eliminar un mensaje (DELETE)
async function eliminarMensaje(idMensaje) {
    const confirmar = confirm("¿Deseas eliminar este mensaje de la base de datos?");
    if (!confirmar) return;

    try {
        const respuesta = await fetch(`${API_URL}/contacto/${idMensaje}`, {
            method: "DELETE",
        });

        const resultado = await respuesta.json();

        if (respuesta.ok) {
            alert(resultado.mensaje);
            cargarMensajes();
        } else {
            alert("Error: " + resultado.mensaje);
        }
    } catch (error) {
        console.error("Error al eliminar mensaje:", error);
        alert("No se pudo conectar con el servidor para eliminar.");
    }
}
// Llamado inicial al cargar la página
cargarProductos();
cargarMensajes();

