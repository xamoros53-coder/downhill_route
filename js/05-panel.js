// 05-panel.js (líneas 820-870 del index.html original)
// Panel inferior plegable (en escritorio siempre está desplegado por CSS)
const miRutaEl = document.getElementById("miRuta");
const btnPanelToggle = document.getElementById("btnPanelToggle");
function setPanel(abierto) {
  miRutaEl.classList.toggle("abierto", abierto);
  btnPanelToggle.setAttribute("aria-expanded", String(abierto));
  [0, 260].forEach(ms => setTimeout(() => map.resize(), ms)); // el mapa cambia de alto
}
const barraRutaEl = document.getElementById("barraRuta");
let gesto = null, huboArrastre = false;
barraRutaEl.addEventListener("pointerdown", (e) => {
  if (e.target.closest("#botonesRuta, .ctl-ruta, #infoPerfil, #chipsRuta, #btnVerLista")) { gesto = null; return; }
  gesto = { y: e.clientY }; huboArrastre = false;
});
barraRutaEl.addEventListener("pointermove", (e) => {
  if (gesto && Math.abs(e.clientY - gesto.y) > 12) huboArrastre = true;
});
barraRutaEl.addEventListener("pointerup", (e) => {
  if (!gesto) return;
  const dy = e.clientY - gesto.y; gesto = null;
  if (dy < -24) setPanel(true); else if (dy > 24) setPanel(false);   // deslizar arriba / abajo
});
barraRutaEl.addEventListener("pointercancel", () => { gesto = null; });
barraRutaEl.addEventListener("click", (e) => {                       // toque en cualquier parte de la barra
  if (e.target.closest("#botonesRuta, .ctl-ruta, #infoPerfil, #chipsRuta, #btnVerLista")) return;
  if (huboArrastre) { huboArrastre = false; return; }
  setPanel(!miRutaEl.classList.contains("abierto"));
});

// Al añadir una bajada o un punto el panel NO se mueve (antes se abría 3 s y se cerraba, y el mapa saltaba dos veces).
// El feedback es: el toast «✓ Añadida…» (06-mi-ruta.js), el contador de la cabecera que se ilumina un momento
// y, si la lista ya estaba abierta, la fila nueva resaltada.
function mostrarAnadido(id) {
  const r = document.getElementById("resumenSheet");
  if (r) { r.classList.remove("pulso"); void r.offsetWidth; r.classList.add("pulso"); setTimeout(() => r.classList.remove("pulso"), 1200); }
  if (!miRutaEl.classList.contains("abierto")) return;
  const el = [...document.querySelectorAll("#miRutaLista .item")].find(x => x.dataset.id === id);
  if (!el) return;
  el.classList.remove("nuevo"); void el.offsetWidth; el.classList.add("nuevo");
  el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  setTimeout(() => el.classList.remove("nuevo"), 1900);
}
