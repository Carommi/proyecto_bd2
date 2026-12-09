const API_URL =
  window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:"
    ? "http://localhost:3000"
    : "https://proyecto-bd2-eqrs.onrender.com";

const formulario = document.getElementById("formularioResenaCRUD");
const listaResenas = document.getElementById("listaResenas");
const estadoResenas = document.getElementById("estadoResenas");
const mensajeFormulario = document.getElementById("mensajeFormulario");
const botonGuardar = document.getElementById("btnGuardarResena");
const botonCancelar = document.getElementById("btnCancelarResena");
const filtroResenas = document.getElementById("filtroResenas");
let resenas = [];
let resenaId = "";

function escaparHTML(valor) {
  return String(valor || "").replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[caracter]);
}

function mostrarMensaje(texto, error = false) {
  mensajeFormulario.textContent = texto;
  mensajeFormulario.className = `form-message${error ? " is-error" : ""}`;
  mensajeFormulario.hidden = false;
}

function renderizarResenas() {
  const busqueda = filtroResenas.value.trim().toLowerCase();
  const filtradas = resenas.filter((resena) =>
    `${resena.producto} ${resena.cliente}`.toLowerCase().includes(busqueda)
  );
  const total = document.getElementById("totalResenas");
  const promedio = document.getElementById("promedioResenas");
  const contador = document.getElementById("contadorResenas");

  total.textContent = resenas.length;
  const calificacionPromedio = resenas.length
    ? resenas.reduce((suma, resena) => suma + Number(resena.calificacion), 0) / resenas.length
    : 0;
  promedio.textContent = resenas.length ? `${calificacionPromedio.toFixed(1)} / 5` : "—";
  contador.textContent = `${resenas.length} ${resenas.length === 1 ? "reseña" : "reseñas"}`;
  listaResenas.innerHTML = "";

  if (!filtradas.length) {
    estadoResenas.querySelector("strong").textContent = resenas.length ? "Sin resultados" : "Aún no hay reseñas";
    estadoResenas.querySelector("p").textContent = resenas.length
      ? "No hay reseñas que coincidan con tu búsqueda."
      : "Sé la primera persona en compartir tu experiencia.";
    estadoResenas.hidden = false;
    listaResenas.hidden = true;
    return;
  }

  estadoResenas.hidden = true;
  listaResenas.hidden = false;
  filtradas.forEach((resena) => {
    const id = resena._id || resena.id;
    const calificacion = Number(resena.calificacion);
    const fecha = resena.fecha ? new Date(resena.fecha).toLocaleDateString("es-ES") : "Reciente";
    const etiquetas = Array.isArray(resena.etiquetas)
      ? resena.etiquetas.map((etiqueta) => `<span class="review-tag">${escaparHTML(etiqueta)}</span>`).join("")
      : "";
    const pros = escaparHTML(resena.detalles && resena.detalles.pros);
    const contras = escaparHTML(resena.detalles && resena.detalles.contras);
    const detalles = pros || contras
      ? `<div class="review-details">
          ${pros ? `<p><strong>Lo que te gustó</strong>${pros}</p>` : ""}
          ${contras ? `<p class="detail-con"><strong>Lo que podría mejorar</strong>${contras}</p>` : ""}
        </div>`
      : "";
    const tarjeta = document.createElement("article");
    tarjeta.className = "review-card";
    tarjeta.innerHTML = `
      <div class="review-card-header">
        <div>
          <h3 class="review-product">${escaparHTML(resena.producto)}</h3>
          <time class="review-date">${escaparHTML(fecha)}</time>
        </div>
        <span class="review-rating">${"★".repeat(calificacion)}${"☆".repeat(5 - calificacion)}</span>
      </div>
      <p class="review-comment">${escaparHTML(resena.comentario)}</p>
      <p class="review-author"><span class="author-avatar">${escaparHTML((resena.cliente || "?").charAt(0).toUpperCase())}</span>${escaparHTML(resena.cliente)}</p>
      ${etiquetas ? `<div class="review-tags">${etiquetas}</div>` : ""}
      ${detalles}
      <div class="review-actions">
        <button type="button" class="review-action" data-accion="editar" data-id="${escaparHTML(id)}">Editar</button>
        <button type="button" class="review-action review-delete" data-accion="eliminar" data-id="${escaparHTML(id)}">Eliminar</button>
      </div>`;
    listaResenas.appendChild(tarjeta);
  });
}

async function cargarResenas() {
  try {
    const respuesta = await fetch(`${API_URL}/resenas`);
    const resultado = await respuesta.json();
    if (!respuesta.ok) throw new Error(resultado.mensaje || "Error al cargar las reseñas.");
    resenas = resultado;
    renderizarResenas();
  } catch (error) {
    console.error("Error al cargar reseñas:", error);
    estadoResenas.querySelector("strong").textContent = "No se pudieron cargar las reseñas";
    estadoResenas.querySelector("p").textContent = error.message;
    estadoResenas.hidden = false;
    listaResenas.hidden = true;
  }
}

function editarResena(resena) {
  resenaId = resena._id || resena.id;
  document.getElementById("producto").value = resena.producto || "";
  document.getElementById("cliente").value = resena.cliente || "";
  document.getElementById("calificacion").value = resena.calificacion || "";
  document.getElementById("comentario").value = resena.comentario || "";
  document.getElementById("pros").value = (resena.detalles && resena.detalles.pros) || "";
  document.getElementById("contras").value = (resena.detalles && resena.detalles.contras) || "";
  document.getElementById("etiquetas").value = Array.isArray(resena.etiquetas)
    ? resena.etiquetas.join(", ")
    : "";
  botonGuardar.firstChild.textContent = "Actualizar reseña ";
  botonCancelar.hidden = false;
  formulario.scrollIntoView({ behavior: "smooth" });
}

function cancelarEdicion() {
  resenaId = "";
  formulario.reset();
  botonGuardar.firstChild.textContent = "Enviar reseña ";
  botonCancelar.hidden = true;
}

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const datos = {
    producto: document.getElementById("producto").value.trim(),
    cliente: document.getElementById("cliente").value.trim(),
    calificacion: Number(document.getElementById("calificacion").value),
    comentario: document.getElementById("comentario").value.trim(),
    etiquetas: document.getElementById("etiquetas").value.split(",").map((etiqueta) => etiqueta.trim()).filter(Boolean),
    detalles: {
      pros: document.getElementById("pros").value.trim(),
      contras: document.getElementById("contras").value.trim(),
    },
  };
  const url = resenaId ? `${API_URL}/resenas/${resenaId}` : `${API_URL}/resenas`;

  try {
    const respuesta = await fetch(url, {
      method: resenaId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    const resultado = await respuesta.json();
    if (!respuesta.ok) throw new Error(resultado.mensaje || "Error al guardar la reseña.");
    cancelarEdicion();
    mostrarMensaje(resultado.mensaje || "Reseña guardada correctamente.");
    await cargarResenas();
  } catch (error) {
    console.error("Error al guardar reseña:", error);
    mostrarMensaje(error.message, true);
  }
});

listaResenas.addEventListener("click", async (evento) => {
  const boton = evento.target.closest("button[data-accion]");
  if (!boton) return;
  const resena = resenas.find((item) => (item._id || item.id) === boton.dataset.id);
  if (!resena) return;

  if (boton.dataset.accion === "editar") {
    editarResena(resena);
    return;
  }
  if (!window.confirm("¿Deseas eliminar esta reseña?")) return;

  try {
    const respuesta = await fetch(`${API_URL}/resenas/${resena._id || resena.id}`, { method: "DELETE" });
    const resultado = await respuesta.json();
    if (!respuesta.ok) throw new Error(resultado.mensaje || "Error al eliminar la reseña.");
    mostrarMensaje(resultado.mensaje || "Reseña eliminada correctamente.");
    await cargarResenas();
  } catch (error) {
    console.error("Error al eliminar reseña:", error);
    mostrarMensaje(error.message, true);
  }
});

botonCancelar.addEventListener("click", cancelarEdicion);
filtroResenas.addEventListener("input", renderizarResenas);
cargarResenas();
