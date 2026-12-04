// 20-diseno.js — rediseño: hoja inferior por estados, menú «Capas y opciones» y mapa limpio
// Necesita css/rediseno.css (después de app.css).

// 1) Selector de modo de enrutamiento (4 botones) sincronizado con el <select id="perfil"> que usa el resto de la app
(function () {
  const sel = document.getElementById("perfil"), seg = document.getElementById("segModo");
  if (!sel || !seg) return;
  const pintar = () => seg.querySelectorAll("button").forEach(b => {
    const on = b.dataset.v === sel.value;
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  seg.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || b.dataset.v === sel.value) return;
    sel.value = b.dataset.v;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    pintar();
  });
  sel.addEventListener("change", pintar);
  pintar();
  window.addEventListener("load", pintar);
})();

// 2) Hoja inferior por estados + menús + mapa limpio
(function () {
  const $ = (id) => document.getElementById(id);
  const miRutaNodo = $("miRuta"), barra = $("barraRuta"), botones = $("botonesRuta"), lista = $("miRutaLista");
  const sel = $("perfil"), circ = $("volverInicio");
  if (!miRutaNodo || !barra || !botones || !lista || !sel || !circ) return;

  // ---------- Hoja modal reutilizable (Capas y opciones, Modo de enrutamiento, ⋯) ----------
  const modal = document.createElement("div");
  modal.id = "hojaMenu"; modal.hidden = true;
  modal.innerHTML = '<div class="hm-scrim"></div><div class="hm-hoja" role="dialog" aria-modal="true" aria-labelledby="hmTitulo"><div class="hm-grab"></div><div class="hm-cab"><h2 id="hmTitulo"></h2><button type="button" class="hm-x" aria-label="Cerrar">×</button></div><div class="hm-cuerpo"></div></div>';
  document.body.appendChild(modal);
  const cuerpo = modal.querySelector(".hm-cuerpo"), tituloEl = modal.querySelector("#hmTitulo"), btnX = modal.querySelector(".hm-x");
  const cerrar = () => { modal.hidden = true; document.body.classList.remove("menu-abierto"); };
  modal.querySelector(".hm-scrim").addEventListener("click", cerrar);
  btnX.addEventListener("click", cerrar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) cerrar(); });
  function abrir(titulo, filas) {
    tituloEl.textContent = titulo; cuerpo.replaceChildren(...filas); modal.hidden = false; document.body.classList.add("menu-abierto"); btnX.focus();
  }
  function fila(texto, sub, control, alPulsar, peligro) {
    const f = document.createElement(alPulsar ? "button" : "div");
    f.className = "hm-fila" + (peligro ? " peligro" : "");
    if (alPulsar) { f.type = "button"; f.addEventListener("click", alPulsar); }
    const t = document.createElement("span"); t.className = "hm-txt"; t.textContent = texto;
    if (sub) { const s = document.createElement("small"); s.textContent = sub; t.appendChild(s); }
    f.appendChild(t);
    if (control) f.appendChild(control);
    return f;
  }
  function filaSwitch(texto, sub, get, set) {
    const sw = document.createElement("span"); sw.className = "hm-sw";
    const f = fila(texto, sub, sw, () => { set(); pintar(); });
    const pintar = () => { const on = !!get(); f.setAttribute("aria-checked", String(on)); f.classList.toggle("on", on); };
    f.setAttribute("role", "switch"); pintar();
    return f;
  }
  const chevron = () => { const c = document.createElement("span"); c.className = "hm-chk"; c.setAttribute("aria-hidden", "true"); c.textContent = "›"; return c; };
  function botonAccion(texto, alPulsar) {
    const b = document.createElement("button"); b.type = "button"; b.className = "hm-acc"; b.textContent = texto;
    b.addEventListener("click", alPulsar); return b;
  }
  const subDe = (f, txt) => { const s = f.querySelector("small"); if (s) s.textContent = txt || ""; };

  function abrirCapas() {
    const filas = [];
    filas.push(filaSwitch("Satélite", null, () => baseSat, () => ponerBase(!baseSat)));
    if (typeof demContour !== "undefined" && demContour) filas.push(filaSwitch("Curvas de nivel", null, () => verCurvas, () => ponerCurvas(!verCurvas)));
    filas.push(filaSwitch("Relieve 3D", null, () => en3D, () => poner3D(!en3D)));
    const orient = $("cfgOrient");
    if (orient) {
      const seg = document.createElement("span"); seg.className = "hm-seg";
      const pintarSeg = () => seg.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(orient.value === b.dataset.v)));
      [["norte", "Norte"], ["marcha", "Marcha"]].forEach(([v, t]) => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.dataset.v = v;
        b.addEventListener("click", () => { orient.value = v; orient.dispatchEvent(new Event("change")); pintarSeg(); });
        seg.appendChild(b);
      });
      pintarSeg();
      filas.push(fila("Al seguir la ruta", "Norte fijo arriba, o el mapa gira contigo", seg));
    }
    const fMapa = fila("Mapa sin conexión", "…", botonAccion("Borrar", () => $("cfgLimpiarMapa").click()));
    const fCache = fila("Caché de bajadas", "…", botonAccion("Vaciar", () => $("cfgLimpiar").click()));
    filas.push(fMapa, fCache);
    filas.push(fila("Importar GPX", null, chevron(), () => { cerrar(); $("btnImportarGPX").click(); }));
    abrir("Capas y opciones", filas);
    // Los textos de estado los calculan funciones de 19-ajustes.js sobre los elementos de Configuración (ocultos)
    if (typeof actualizarConfig === "function" && typeof infoMapaGuardado === "function") {
      Promise.all([actualizarConfig(), infoMapaGuardado()]).then(() => {
        subDe(fMapa, $("cfgMapaInfo").textContent); subDe(fCache, $("cfgInfo").textContent);
      }).catch(() => {});
    }
  }
  const habiaRuta = () => typeof rutaGenerada !== "undefined" && !!rutaGenerada;
  const avisoCambio = (habia) => { if (habia && typeof toast === "function") toast("Vuelve a generar la ruta con el nuevo ajuste"); };
  function abrirModo() {
    const filas = [...$("segModo").querySelectorAll("button")].map(b => {
      const marca = document.createElement("span"); marca.className = "hm-chk"; marca.textContent = b.dataset.v === sel.value ? "✓" : "";
      return fila(b.textContent, b.title, marca, () => {
        const habia = habiaRuta();
        sel.value = b.dataset.v; sel.dispatchEvent(new Event("change", { bubbles: true })); cerrar(); actualizar(); avisoCambio(habia);
      });
    });
    abrir("Modo de enrutamiento", filas);
  }
  // ---------- Elementos nuevos dentro de la barra de la hoja ----------
  const titulo = document.createElement("div"); titulo.id = "hojaTitulo";
  titulo.innerHTML = '<span id="hojaTxt"></span><button type="button" id="btnVerLista">Ver lista</button>';
  const zonaInfo = document.createElement("div"); zonaInfo.id = "zonaInfo";
  const chips = document.createElement("div"); chips.id = "chipsRuta";
  chips.innerHTML = '<button type="button" class="chipR" id="chipCircular" aria-pressed="true">Circular</button><button type="button" class="chipR" id="chipModo" aria-haspopup="dialog">Trekking ▾</button>';
  barra.append(titulo, zonaInfo, chips);
  const btnExportar = document.createElement("button");
  btnExportar.type = "button"; btnExportar.id = "btnExportar"; btnExportar.textContent = "Exportar GPX";
  botones.appendChild(btnExportar);

  $("btnVerLista").addEventListener("click", (e) => { e.stopPropagation(); setPanel(!miRutaNodo.classList.contains("abierto")); });
  $("chipCircular").addEventListener("click", () => { const habia = habiaRuta(); circ.checked = !circ.checked; circ.dispatchEvent(new Event("change", { bubbles: true })); actualizar(); avisoCambio(habia); });
  $("chipModo").addEventListener("click", abrirModo);
  btnExportar.addEventListener("click", () => { if (typeof descargarRuta === "function") descargarRuta(); });
  sel.addEventListener("change", () => actualizar());
  circ.addEventListener("change", () => actualizar());

  // ---------- Estado de la hoja: vacío → selección → ruta ----------
  function actualizar() {
    const nB = lista.querySelectorAll(".item:not(.punto-inter)").length, nP = lista.querySelectorAll(".item.punto-inter").length;
    const generada = typeof rutaGenerada !== "undefined" && !!rutaGenerada;
    const estado = generada ? "ruta" : (nB + nP) ? "seleccion" : "vacio";
    ["vacio", "seleccion", "ruta"].forEach(s => miRutaNodo.classList.toggle("est-" + s, s === estado));
    let txt;
    if (estado === "vacio") txt = "Toca en el mapa tu punto de inicio y tus bajadas";
    else if (estado === "ruta") { const r = $("perfilResumen"); txt = (r && r.textContent.trim()) || "Ruta lista"; }
    else {
      const partes = [];
      if (nB) partes.push(`${nB} bajada${nB === 1 ? "" : "s"}`);
      if (nP) partes.push(`${nP} punto${nP === 1 ? "" : "s"}`);
      txt = partes.join(" · ");
    }
    $("hojaTxt").textContent = txt;
    $("btnVerLista").textContent = miRutaNodo.classList.contains("abierto") ? "Ocultar lista" : "Ver lista";
    const cc = $("chipCircular"); cc.textContent = circ.checked ? "Circular" : "No circular"; cc.setAttribute("aria-pressed", String(circ.checked));
    const b = $("segModo").querySelector('button[data-v="' + sel.value + '"]');
    $("chipModo").textContent = (b ? b.textContent : sel.value) + " ▾";
  }
  const mo = new MutationObserver(actualizar);
  mo.observe(lista, { childList: true, subtree: true });
  mo.observe($("btnGenerar"), { attributes: true, childList: true, characterData: true, subtree: true });
  mo.observe($("btnSeguir"), { attributes: true, attributeFilter: ["hidden"] });
  mo.observe(miRutaNodo, { attributes: true, attributeFilter: ["class"] });
  const pr = $("perfilResumen"); if (pr) mo.observe(pr, { childList: true, characterData: true, subtree: true });
  actualizar();

  // «N bajadas disponibles en la zona» sale por el mismo canal que los avisos (#estadoRuta): se lleva a la hoja y no flota sobre el mapa
  const est = $("estadoRuta");
  if (est) {
    // Los avisos (#estadoRuta) llevan una × para cerrarlos. Va en un envoltorio aparte porque el resto de la app
    // reescribe el texto de #estadoRuta con textContent, lo que borraría cualquier botón puesto dentro.
    const envoltorio = document.createElement("div"); envoltorio.id = "estadoWrap"; envoltorio.hidden = true;
    est.parentNode.insertBefore(envoltorio, est); envoltorio.appendChild(est);
    est.setAttribute("aria-live", "polite");
    const cerrarAviso = document.createElement("button");
    cerrarAviso.type = "button"; cerrarAviso.id = "estadoCerrar"; cerrarAviso.setAttribute("aria-label", "Cerrar aviso"); cerrarAviso.textContent = "×";
    cerrarAviso.addEventListener("click", () => { est.textContent = ""; });
    envoltorio.appendChild(cerrarAviso);
    const mirar = () => {
      const t = est.textContent || "", esConteo = /disponibles? en la zona/i.test(t);
      est.classList.toggle("conteo", esConteo);
      if (esConteo) zonaInfo.textContent = t;
      envoltorio.hidden = !t.trim() || esConteo;
    };
    new MutationObserver(mirar).observe(est, { childList: true, characterData: true, subtree: true });
    mirar();
  }

  // ---------- Mapa limpio ----------
  // El botón de capas del mapa (antes alternaba satélite) abre «Capas y opciones»; el 3D vive dentro del menú
  if (typeof baseControl !== "undefined" && baseControl._b) {
    const nuevo = baseControl._b.cloneNode(true);   // clon = sin el listener antiguo
    baseControl._b.replaceWith(nuevo); baseControl._b = nuevo;
    baseControl.refrescar = function () { this._b.style.color = ""; this._b.title = "Capas y opciones"; this._b.setAttribute("aria-label", "Capas y opciones"); };
    baseControl.refrescar();
    nuevo.addEventListener("click", abrirCapas);
  }
  if (typeof control3D !== "undefined" && control3D._c) control3D._c.style.display = "none";
  // La brújula solo se ve cuando el mapa está girado o inclinado
  if (typeof map !== "undefined") {
    const girar = () => document.body.classList.toggle("mapa-girado", Math.abs(map.getBearing()) > 1 || map.getPitch() > 1);
    map.on("rotate", girar); map.on("pitch", girar); girar();
  }
  // La atribución de MapLibre ocupa tres líneas: en móvil arranca plegada tras el icono «i» (sigue accesible con un toque)
  if (typeof map !== "undefined" && window.matchMedia("(max-width: 720px)").matches) {
    const plegarAtrib = () => document.querySelectorAll(".maplibregl-ctrl-attrib").forEach(a => { a.removeAttribute("open"); a.classList.remove("maplibregl-compact-show"); });
    plegarAtrib(); map.on("load", plegarAtrib); map.once("idle", plegarAtrib); setTimeout(plegarAtrib, 1500);
  }
})();
