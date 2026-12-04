// 08-ui.js (líneas 1112-1177 del index.html original)
let toastT = null;
function toast(msg, ms = 2200) {
  const el = document.getElementById("toast"); el.firstElementChild.textContent = msg; el.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), ms);
}
// Sin cuadro de pasos: los controles del mapa no dejan hueco para él
const mapwrapEl = document.getElementById("mapwrap");
mapwrapEl.classList.add("pasosOff");
mapwrapEl.style.setProperty("--pasosAlto", "0px");
// Hueco de compatibilidad por si algún archivo aún lo llama; se puede borrar cuando ya no lo use ninguno
function actualizarPasos() {}
function actualizarContornoRuta() {
  if (!map.getLayer("tramos-miruta")) return;
  const ids = miRuta.filter(id => !esPunto(id));
  map.setFilter("tramos-miruta", ids.length ? ["in", ["get", "bajada_id"], ["literal", ids]] : ["==", ["get", "bajada_id"], ""]);
}
function esc(t) { return String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
const idDe = f => f.properties.id;
const catDe = p => p.dificultad_color || "sin";
const colorDe = p => COLORES[catDe(p)];
function fmtLong(m) { return m >= 1000 ? (m / 1000).toFixed(2).replace(".", ",") + " km" : m + " m"; }
function badgeFiab(p) { return p.fiabilidad === "osm" ? `<span class="badge osm">OSM</span>` : `<span class="badge det">detectada</span>`; }

function setEstado(msg) { document.getElementById("estadoRuta").textContent = msg || ""; }

