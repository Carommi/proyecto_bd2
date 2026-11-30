
const API_URL =
  window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:"
    ? "http://localhost:3000"
    : "https://proyecto-bd2-eqrs.onrender.com";

const lista = document.getElementById("listaProductos");
const form = document.getElementById("formularioProducto");
const idInput = document.getElementById("productoId");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const imagenInput = document.getElementById("imagenArchivo");
const guardar = document.getElementById("btnGuardar");
const cancelar = document.getElementById("btnCancelar");

let productos = [];

function convertirImagenBase64(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();

    lector.onload = () => resolve(lector.result);
    lector.onerror = () => reject(new Error("No se pudo leer la imagen"));

    lector.readAsDataURL(archivo);
  });
}

if (imagenInput) {
  imagenInput.addEventListener("change", async () => {
    const archivo = imagenInput.files[0];
    const contenedorVistaPrevia = document.getElementById("contenedorVistaPrevia");
    const vistaPreviaImagen = document.getElementById("vistaPreviaImagen");
    const textoVistaPrevia = document.getElementById("textoVistaPrevia");

    if (!archivo) {
      contenedorVistaPrevia.style.display = "none";
      return;
    }

    if (!archivo.type.startsWith("image/")) {
      alert("Selecciona un archivo de imagen válido.");
      imagenInput.value = "";
      contenedorVistaPrevia.style.display = "none";
      return;
    }

    if (archivo.size > 6 * 1024 * 1024) {
      alert("La imagen no puede superar los 6 MB.");
      imagenInput.value = "";
      contenedorVistaPrevia.style.display = "none";
      return;
    }

    try {
      vistaPreviaImagen.src = await convertirImagenBase64(archivo);
      textoVistaPrevia.textContent = archivo.name;
      contenedorVistaPrevia.style.display = "flex";
    } catch (error) {
      console.error("Error al mostrar la vista previa:", error);
      alert("No se pudo cargar la vista previa.");
    }
  });
}

async function cargarProductos() {
  try {
    const respuesta = await fetch(`${API_URL}/productos`);

    if (!respuesta.ok) {
      throw new Error("No se pudo consultar el inventario");
    }

    productos = await respuesta.json();
    mostrarProductos();

  } catch (error) {
    console.error("Error al cargar productos:", error);

    lista.innerHTML = `
      <div class="estado-vacio">
        <span class="empty-icon">↻</span>
        <strong>No pudimos conectar con el catálogo</strong>
        <p>Comprueba tu conexión e inténtalo de nuevo.</p>
      </div>
    `;
  }
}

function mostrarProductos() {
  const q = document.getElementById("buscarProducto")
    .value.trim().toLocaleLowerCase("es");

  const visibles = productos.filter(p =>
    p.nombre.toLocaleLowerCase("es").includes(q)
  );

  document.getElementById("totalProductos").textContent =
    productos.length.toLocaleString("es-CO");

  document.getElementById("totalStock").textContent =
    productos.reduce((n, p) => n + Number(p.stock || 0), 0)
      .toLocaleString("es-CO");

  document.getElementById("contadorProductos").textContent =
    visibles.length;

  lista.replaceChildren();

  if (!visibles.length) {
    const vacio = document.createElement("div");
    vacio.className = "estado-vacio";

    vacio.innerHTML = `
      <span class="empty-icon">✳</span>
      <strong>${q ? "No encontramos coincidencias" : "Aún no hay productos"}</strong>
      <p>${q ? "Prueba con otro nombre." : "Añade el primero usando el formulario."}</p>
    `;

    lista.appendChild(vacio);
    return;
  }

  visibles.forEach(p => {
    const card = document.createElement("article");
    card.className = "producto";

    // Imagen del producto
    const imagen = document.createElement("img");
    imagen.className = "producto-imagen";
    imagen.alt = `Imagen de ${p.nombre}`;
    imagen.loading = "lazy";

    const rutasImagenes = {
      "macbook": "./img/macbook-pro-16-m3-max.svg",
      "samsung": "./img/samsung-galaxy-s24-ultra.svg",
      "dell": "./img/dell-xps-15.svg",
      "sony": "./img/sony-wh-1000xm5.svg",
      "logitech": "./img/logitech-mx-master-3s.svg",
      "lg c3": "./img/lg-c3-oled-55.svg",
      "ipad": "./img/ipad-air-m2.svg",
      "asus": "./img/asus-rog-swift-pg27aqdm.svg",
      "playstation": "./img/playstation-5-slim.svg",
      "keychron": "./img/keychron-q1-pro.svg",
      "mouse gamer": "./img/mouse-gamer-inalambrico.svg",
      "monitor 24": "./img/monitor-24-fhd.svg",
      "tarjeta de video": "./img/tarjeta-video-nvidia.svg",
      "ssd": "./img/ssd-m2-1tb.svg",
      "procesador": "./img/procesador-cpu.svg"
    };

    const nombreProducto = p.nombre.toLocaleLowerCase("es");

    const imagenEncontrada = Object.entries(rutasImagenes).find(
      ([nombre]) => nombreProducto.includes(nombre)
    );

    imagen.src = p.imagen_url || (imagenEncontrada ? imagenEncontrada[1] : "");

    if (!imagen.src) {
      imagen.style.display = "none";
    }

    imagen.onerror = () => {
      imagen.style.display = "none";
    };

    // Información
    const info = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = p.nombre;

    const price = document.createElement("p");
    price.className = "producto-precio";
    price.textContent = new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      maximumFractionDigits: 0
    }).format(p.precio);

    const units = document.createElement("p");
    units.textContent =
      `${p.stock} ${Number(p.stock) === 1 ? "unidad" : "unidades"} disponibles`;

    info.append(title, price, units);

    // Botones
    const actions = document.createElement("div");
    actions.className = "acciones";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "btn-editar";
    edit.textContent = "Editar";
    edit.addEventListener("click", () => editar(p));

    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn-eliminar";
    del.textContent = "Eliminar";
    del.addEventListener("click", () => eliminar(p.id));

    actions.append(edit, del);

    card.append(imagen, info, actions);
    lista.appendChild(card);
  });
}

function editar(p) {
  idInput.value = p.id;
  nombreInput.value = p.nombre;
  precioInput.value = p.precio;
  stockInput.value = p.stock;

  imagenInput.value = "";
  const contenedorVistaPrevia = document.getElementById("contenedorVistaPrevia");
  const vistaPreviaImagen = document.getElementById("vistaPreviaImagen");
  const textoVistaPrevia = document.getElementById("textoVistaPrevia");

  if (p.imagen_url) {
    vistaPreviaImagen.src = p.imagen_url;
    textoVistaPrevia.textContent = "Imagen actual (elige otra para cambiarla)";
    contenedorVistaPrevia.style.display = "flex";
  } else {
    contenedorVistaPrevia.style.display = "none";
  }

  document.getElementById("tituloFormulario").textContent =
    "Editar producto";

  guardar.innerHTML = 'Actualizar producto <span>↗</span>';
  cancelar.style.display = "block";

  nombreInput.focus();

  document.getElementById("registro").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}

function limpiar() {
  form.reset();
  idInput.value = "";
  document.getElementById("contenedorVistaPrevia").style.display = "none";

  document.getElementById("tituloFormulario").textContent =
    "Añadir producto";

  guardar.innerHTML = 'Guardar producto <span>↗</span>';
  cancelar.style.display = "none";
}

document.getElementById("buscarProducto")
  .addEventListener("input", mostrarProductos);

cancelar.addEventListener("click", limpiar);

form.addEventListener("submit", async e => {
  e.preventDefault();

  const id = idInput.value;
  const archivo = imagenInput.files[0];

  try {
    const datos = {
      nombre: nombreInput.value.trim(),
      precio: precioInput.value,
      stock: stockInput.value
    };

    if (archivo) {
      if (!archivo.type.startsWith("image/")) {
        alert("Selecciona un archivo de imagen válido.");
        return;
      }

      if (archivo.size > 6 * 1024 * 1024) {
        alert("La imagen no puede superar los 6 MB.");
        return;
      }

      datos.imagenBase64 = await convertirImagenBase64(archivo);
    }

    guardar.disabled = true;
    guardar.textContent = "Guardando...";

    const respuesta = await fetch(
      `${API_URL}/productos${id ? `/${id}` : ""}`,
      {
        method: id ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(datos)
      }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(resultado.mensaje || "No se pudo guardar el producto");
    }

    alert(resultado.mensaje || "Producto guardado correctamente.");

    limpiar();
    await cargarProductos();

  } catch (error) {
    console.error("Error al guardar producto:", error);
    alert(error.message || "No se pudo guardar el producto.");

  } finally {
    guardar.disabled = false;

    guardar.innerHTML = idInput.value
      ? 'Actualizar producto <span>↗</span>'
      : 'Guardar producto <span>↗</span>';
  }
});

async function eliminar(id) {
  if (!confirm("¿Deseas eliminar este producto de la base de datos?")) {
    return;
  }

  try {
    const respuesta = await fetch(`${API_URL}/productos/${id}`, {
      method: "DELETE"
    });

    if (!respuesta.ok) {
      throw new Error("No se pudo eliminar el producto");
    }

    if (idInput.value == id) {
      limpiar();
    }

    await cargarProductos();

  } catch (error) {
    console.error("Error al eliminar:", error);
    alert(error.message);

  }
}

cargarProductos();
