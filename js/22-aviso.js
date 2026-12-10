// Aviso de responsabilidad: se pide aceptarlo antes de generar la primera ruta.
(function () {
  const CLAVE = "avisoRutaAceptado";
  const VERSION = "1"; // súbelo si cambias el texto: se volverá a pedir
  let aceptado = false;
  try { aceptado = localStorage.getItem(CLAVE) === VERSION; } catch (e) {}

  const css = document.createElement("style");
  css.textContent = `
  #avisoRuta{box-sizing:border-box;width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;border:0;border-top:6px solid #2a6b4a;border-radius:12px;padding:20px;background:#fff;color:#1c241f;font:15px/1.45 system-ui,sans-serif;text-align:left}
  #avisoRuta::backdrop{background:rgba(10,25,18,.6)}
  #avisoRuta h2{margin:0 0 10px;font-size:20px}
  #avisoRuta ul{margin:10px 0;padding-left:18px}
  #avisoRuta li{margin:6px 0}
  #avisoRuta .av-botones{display:flex;gap:10px;margin-top:16px}
  #avisoRuta button{flex:1;margin:0;padding:12px;border-radius:8px;border:1px solid #2a6b4a;font:600 15px system-ui,sans-serif;cursor:pointer;background:#fff;color:#2a6b4a}
  #avisoRuta button.si{background:#2a6b4a;color:#fff}`;
  document.head.appendChild(css);

  const dlg = document.createElement("dialog");
  dlg.id = "avisoRuta";
  dlg.setAttribute("aria-labelledby", "avisoRutaTitulo");
  dlg.innerHTML = `
    <h2 id="avisoRutaTitulo">Antes de salir a rodar</h2>
    <p>Esta app está en fase beta. Las rutas se generan automáticamente con datos de mapas que pueden estar incompletos, desactualizados o ser erróneos. </p>
	<p>Una ruta generada no está revisada sobre el terreno ni garantiza que sea ciclable.	</p>
 <!-- <ul>
      <li>Una ruta generada no está revisada sobre el terreno ni garantiza que sea ciclable, segura o legal.</li>
      <li>Comprueba antes el recorrido, la meteorología, la normativa local y los permisos de paso (propiedades privadas, espacios protegidos).</li>
      <li>Valora tu nivel, tu forma física y tu equipo, usa casco y date la vuelta ante cualquier duda.</li>
      <li>El MTB es una actividad de riesgo: decides tú si sigues la ruta y por dónde.</li>
    </ul>
    <p>En la medida en que lo permita la ley, el creador de la app no responde de los daños derivados del uso de las rutas.</p>
-->
    <div class="av-botones">
      <button type="button" class="no" autofocus>Cancelar</button>
      <button type="button" class="si">Entiendo y acepto</button>
    </div>`;
  document.body.appendChild(dlg);

  let boton = null;
  // Fase de captura: se ejecuta antes que el código que genera la ruta.
  document.addEventListener("click", function (e) {
    const b = e.target.closest && e.target.closest("#btnGenerar");
    if (!b || aceptado) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    boton = b;
    if (!dlg.open) dlg.showModal();
  }, true);

  dlg.querySelector(".no").addEventListener("click", () => dlg.close());
  dlg.querySelector(".si").addEventListener("click", () => {
    aceptado = true;
    try { localStorage.setItem(CLAVE, VERSION); } catch (e) {}
    dlg.close();
    boton.click();
  });
})();
