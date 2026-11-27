const API_URL = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" || window.location.protocol === "file:"
  ? "http://localhost:3000"
  : "https://proyecto-bd2-eqrs.onrender.com";
const lista = document.getElementById("listaProductos");
const form = document.getElementById("formularioProducto");
const idInput = document.getElementById("productoId");
const nombreInput = document.getElementById("nombre");
const precioInput = document.getElementById("precio");
const stockInput = document.getElementById("stock");
const guardar = document.getElementById("btnGuardar");
const cancelar = document.getElementById("btnCancelar");
let productos = [];

async function cargarProductos() {
  try {
    const respuesta = await fetch(`${API_URL}/productos`);
    if (!respuesta.ok) throw new Error("No se pudo consultar el inventario");
    productos = await respuesta.json();
    mostrarProductos();
  } catch (error) {
    console.error(error);
    lista.innerHTML = '<div class="estado-vacio"><span class="empty-icon">↻</span><strong>No pudimos conectar con el catálogo</strong><p>Comprueba tu conexión e inténtalo de nuevo.</p></div>';
  }
}
function mostrarProductos() {
  const q = document.getElementById("buscarProducto").value.trim().toLocaleLowerCase("es");
  const visibles = productos.filter(p => p.nombre.toLocaleLowerCase("es").includes(q));
  document.getElementById("totalProductos").textContent = productos.length.toLocaleString("es-CO");
  document.getElementById("totalStock").textContent = productos.reduce((n,p) => n + Number(p.stock || 0), 0).toLocaleString("es-CO");
  document.getElementById("contadorProductos").textContent = visibles.length;
  lista.replaceChildren();
  if (!visibles.length) {
    const vacio = document.createElement("div"); vacio.className = "estado-vacio";
    vacio.innerHTML = `<span class="empty-icon">✳</span><strong>${q ? "No encontramos coincidencias" : "Aún no hay productos"}</strong><p>${q ? "Prueba con otro nombre." : "Añade el primero usando el formulario."}</p>`;
    lista.appendChild(vacio); return;
  }
  visibles.forEach(p => {
    const card = document.createElement("article"); card.className = "producto";
    const info = document.createElement("div");
    const title = document.createElement("h3"); title.textContent = p.nombre;
    const price = document.createElement("p"); price.className = "producto-precio";
    price.textContent = new Intl.NumberFormat("es-CO", {style:"currency",currency:"COP",maximumFractionDigits:0}).format(p.precio);
    const units = document.createElement("p"); units.textContent = `${p.stock} ${Number(p.stock) === 1 ? "unidad" : "unidades"} disponibles`;
    info.append(title,price,units);
    const actions = document.createElement("div"); actions.className = "acciones";
    const edit = document.createElement("button"); edit.type="button"; edit.className="btn-editar"; edit.textContent="Editar";
    edit.addEventListener("click",()=>editar(p));
    const del = document.createElement("button"); del.type="button"; del.className="btn-eliminar"; del.textContent="Eliminar";
    del.addEventListener("click",()=>eliminar(p.id));
    actions.append(edit,del); card.append(info,actions); lista.appendChild(card);
  });
}
function editar(p) {
  idInput.value=p.id; nombreInput.value=p.nombre; precioInput.value=p.precio; stockInput.value=p.stock;
  document.getElementById("tituloFormulario").textContent="Editar producto";
  guardar.innerHTML='Actualizar producto <span>↗</span>'; cancelar.style.display="block";
  nombreInput.focus(); document.getElementById("registro").scrollIntoView({behavior:"smooth",block:"center"});
}
function limpiar() {
  form.reset(); idInput.value=""; document.getElementById("tituloFormulario").textContent="Añadir producto";
  guardar.innerHTML='Guardar producto <span>↗</span>'; cancelar.style.display="none";
}
document.getElementById("buscarProducto").addEventListener("input",mostrarProductos);
cancelar.addEventListener("click",limpiar);
form.addEventListener("submit",async e=>{
  e.preventDefault(); const id=idInput.value;
  try {
    const res=await fetch(`${API_URL}/productos${id?`/${id}`:""}`,{method:id?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({nombre:nombreInput.value.trim(),precio:precioInput.value,stock:stockInput.value})});
    if(!res.ok) throw new Error("No se pudo guardar el producto");
    limpiar(); await cargarProductos();
  } catch(error) { console.error(error); alert("No se pudo guardar el producto. Inténtalo de nuevo."); }
});
async function eliminar(id) {
  if(!confirm("¿Deseas eliminar este producto de la base de datos?")) return;
  try { const res=await fetch(`${API_URL}/productos/${id}`,{method:"DELETE"}); if(!res.ok) throw new Error(); if(idInput.value==id) limpiar(); await cargarProductos(); }
  catch(error) { console.error(error); alert("No se pudo eliminar el producto. Inténtalo de nuevo."); }
}
cargarProductos();




