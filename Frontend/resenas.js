const formulario = document.getElementById("formularioResenaCRUD");
const mensajeFormulario = document.getElementById("mensajeFormulario");

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  mensajeFormulario.textContent =
    "La recepción todavía no está habilitada. Tu reseña no se envió ni se guardó.";
  mensajeFormulario.classList.add("is-notice");
  mensajeFormulario.hidden = false;
});
