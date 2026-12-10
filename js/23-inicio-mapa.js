// 23-inicio-mapa.js: si hay bajadas o puntos guardados, el mapa abre ahí y no en tu ubicación.
(function () {
  const coords = [];   // [lon, lat]
  const recoger = (c) => {
    if (!Array.isArray(c)) return;
    if (typeof c[0] === "number") coords.push([c[0], c[1]]); else c.forEach(recoger);
  };
  for (const id of miRuta) {
    if (esPunto(id)) { const p = puntosInter.get(id); if (p) coords.push([p[1], p[0]]); }
    else { const f = porId.get(id); if (f && f.geometry) recoger(f.geometry.coordinates); }
  }
  console.log("[inicio-mapa] cargado; puntos guardados para encuadrar:", coords.length);
  if (!coords.length) return;   // sin nada guardado: todo como antes

  // La cámara no va a tu ubicación hasta que pulses ◎ o «Seguir ruta».
  // Se bloquea ubic.mover, por donde pasan todos los centrados, así que el punto azul sí aparece.
  let bloqueado = true;
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest(".ubic-btn, #btnSeguir")) bloqueado = false;
  }, true);
  const mover = ubic.mover;
  ubic.mover = function () {
    if (bloqueado) { this.zoomPend = 0; return; }
    mover.call(this);
  };

  const limites = new maplibregl.LngLatBounds(coords[0], coords[0]);
  coords.forEach(c => limites.extend(c));
  map.fitBounds(limites, { padding: 60, maxZoom: 15, duration: 0 });

  // Hasta que toques la pantalla o una tecla, nada más puede mover el mapa (venga del archivo que venga)
  const originales = {};
  const soltar = () => Object.assign(map, originales);
  for (const n of ["easeTo", "flyTo", "jumpTo", "fitBounds", "setCenter"]) {
    originales[n] = map[n];
    map[n] = function () {
      console.warn("[inicio-mapa] bloqueado " + n, new Error().stack);
      return this;
    };
  }
  for (const ev of ["pointerdown", "keydown", "wheel"]) document.addEventListener(ev, soltar, { capture: true, once: true });
})();
