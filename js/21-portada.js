// 21-portada.js — portada con foto y una sola acción. Se muestra una vez por sesión y solo si no hay una ruta en curso.
(function () {
  const p = document.getElementById("portada"), app = document.getElementById("app");
  if (!p) return;
  const quitar = () => { p.hidden = true; if (app) app.inert = false; };
  const forzar = new URLSearchParams(location.search).has("portada");   // ?portada=1 para probarla siempre
  let vista = false;
  try { vista = sessionStorage.getItem("portadaVista") === "1"; } catch (e) {}
  let hayRuta = false;   // miRuta aún no está cargada en este momento: se mira lo guardado
  try { hayRuta = localStorage.getItem("rutaGuardada") === "1" || JSON.parse(localStorage.getItem("miRuta_v2") || "[]").length > 0; } catch (e) {}   // con ruta guardada se va directo al mapa
  if (!forzar && (vista || hayRuta)) { quitar(); return; }
  if (app) app.inert = true;   // el mapa de detrás no recibe foco ni toques mientras se ve la portada
  const go = document.getElementById("portadaGo");
  go.focus({ preventScroll: true });
  go.addEventListener("click", () => {
    try { sessionStorage.setItem("portadaVista", "1"); } catch (e) {}
    if (app) app.inert = false;
    p.classList.add("saliendo");
    setTimeout(quitar, 400);
  });
})();
