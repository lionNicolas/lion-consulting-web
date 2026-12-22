/* Conversación guiada: tres pasos, revisión editable y envío por el canal que elija el visitante.
   Las respuestas viven solo en la página; no se guardan ni se envían a ningún servidor. */
(function () {
  "use strict";
  var cfg = window.Lion.config, msj = window.Lion.mensajes, medir = window.Lion.analitica.registrar;
  var $ = function (id) { return document.getElementById(id); };
  var form = $("formulario"), pasos = form.querySelectorAll(".paso");
  var actual = 1, iniciado = false, finalizado = false, autorizadoEl = null, ultimoCambio = -1000;
  var generado = "", alterno = ""; // texto armado con las respuestas, y el que queda disponible para intercambiar

  /* Opciones desde la configuración */
  cfg.necesidades.forEach(function (n) {
    var l = document.createElement("label"), i = document.createElement("input"), s = document.createElement("span");
    i.type = "radio"; i.name = "necesidad"; i.value = n.id; s.textContent = n.texto;
    l.appendChild(i); l.appendChild(s); $("necesidad-opciones").appendChild(l);
  });
  ["Seleccione"].concat(cfg.tiposOrganizacion).forEach(function (t, i) { $("tipo").add(new Option(t, i ? t : "")); });
  $("fecha").min = msj.manana();
  form.hidden = false;

  function elegido(nombre) { var r = form.querySelector('input[name="' + nombre + '"]:checked'); return r ? r.value : ""; }
  function respuestas() {
    return {
      necesidad: elegido("necesidad"), detalle: $("detalle").value, empresa: $("empresa").value, tipo: $("tipo").value,
      situacion: $("situacion").value, medio: elegido("medio"), telefono: $("telefono").value,
      correo: $("correo").value, reunion: $("reunion").checked, modalidad: elegido("modalidad"), fecha: $("fecha").value, franja: $("franja").value, autorizadoEl: autorizadoEl
    };
  }

  function error(id, hay) {
    $("e-" + id).hidden = !hay;
    var c = $(id);
    if (c) { if (hay) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid"); }
    return hay;
  }
  /* Longitudes: el texto nunca se recorta en silencio; se avisa y se conserva completo */
  function excede(id) { return msj.limpiar($(id).value).length > +$(id).dataset.max; }
  function contar(id) {
    var n = msj.limpiar($(id).value).length, max = +$(id).dataset.max;
    $("c-" + id).hidden = n < max * 0.8;
    $("c-" + id).textContent = n + " de " + max + " caracteres";
  }

  function validar(paso) {
    var r = respuestas(), fallas = [];
    function revisar(id, mal, foco) { if (error(id, mal)) fallas.push(foco || $(id)); }
    if (paso === 1) revisar("necesidad", !r.necesidad, form.querySelector('input[name="necesidad"]'));
    if (paso === 1) revisar("detalle", excede("detalle"));
    if (paso === 2) revisar("situacion", excede("situacion"));
    if (paso === 3) {
      revisar("telefono", r.medio !== "correo" && !msj.telefonoValido(r.telefono));
      revisar("correo", r.medio === "correo" && !msj.correoValido(r.correo));
      revisar("fecha", r.reunion && ($("fecha").validity.badInput || (!!r.fecha && r.fecha < msj.manana())));
      revisar("autorizo", !$("autorizo").checked);
    }
    if (fallas.length) fallas[0].focus();
    return !fallas.length;
  }

  function mostrar(n, silencioso) {
    var regresa = n < actual;
    actual = n;
    ultimoCambio = performance.now();
    Array.prototype.forEach.call(pasos, function (p, i) { p.classList.toggle("regresa", regresa); p.hidden = i !== n - 1; });
    $("avance-texto").textContent = n < 4 ? "Paso " + n + " de 3" : "Revisión";
    $("avance-linea").style.transform = "scaleX(" + n / 4 + ")";
    $("atras").hidden = n === 1;
    $("atras").textContent = n === 4 ? "Editar respuestas" : "Volver";
    $("siguiente").hidden = n === 4;
    $("siguiente").textContent = n === 3 ? "Revisar solicitud" : "Continuar";
    if (n === 2) $("contexto").textContent = "Sobre: " + msj.textoNecesidad(elegido("necesidad"));
    if (n === 4) preparar();
    if (silencioso) return;
    $("p" + n).focus({ preventScroll: true });
    if ($("conversacion").getBoundingClientRect().top < 0) $("conversacion").scrollIntoView({ behavior: "instant" });
    ultimoCambio = performance.now(); // en un equipo lento, la pausa cuenta desde que el paso ya se ve
  }
  function iniciar() { if (!iniciado) { iniciado = true; medir("formulario_inicio", {}); } }

  /* Revisión. Un texto editado nunca se pierde: si las respuestas cambian, se ofrecen ambas versiones */
  function preparar() {
    var r = respuestas(), texto = msj.componer(r), m = $("mensaje"), editado = generado && m.value !== generado;
    if (texto !== generado) {
      if (editado) { alterno = texto; ofrecer("Usar las nuevas respuestas"); } else m.value = texto;
      generado = texto;
    }
    $("enviar-wa").className = "boton " + (r.medio === "correo" ? "boton-linea" : "boton-oro");
    $("enviar-correo").className = "boton " + (r.medio === "correo" ? "boton-oro" : "boton-linea");
    $("estado").textContent = "";
    enlaces();
    if (!finalizado) {
      finalizado = true;
      medir("formulario_completo", { necesidad: r.necesidad, medio: r.medio, reunion: r.reunion });
    }
    if (r.reunion) medir("reunion_preparada", { modalidad: r.modalidad });
  }
  function ofrecer(accion) { $("aviso-edicion").hidden = false; $("cambiar-texto").textContent = accion; }
  $("cambiar-texto").addEventListener("click", function () {
    var m = $("mensaje"), previo = m.value;
    m.value = alterno; alterno = previo;
    ofrecer(m.value === generado ? "Recuperar mi texto editado" : "Usar las nuevas respuestas");
    enlaces();
  });
  function enlaces() {
    var t = msj.limpiar($("mensaje").value), valido = !!t && !excede("mensaje");
    $("enviar-wa").href = msj.enlaceWhatsApp(t);
    $("enviar-correo").href = msj.enlaceCorreo($("reunion").checked ? "Solicitud de reunión" : "Solicitud de contacto", t);
    $("nota-correo").hidden = $("enviar-correo").href.length < 1900;
    contar("mensaje");
    if (valido) error("mensaje", false);
    return valido;
  }
  function estado(canal, nota) {
    var e = $("estado"), ol = document.createElement("ol"), p = document.createElement("p");
    e.textContent = "";
    [["Solicitud preparada", 1], [canal + " abierto", 1], ["Mensaje pendiente de envío por usted", 0]].forEach(function (x) {
      var li = document.createElement("li"), s = document.createElement("span");
      s.textContent = x[0]; if (x[1]) li.className = "listo"; li.appendChild(s); ol.appendChild(li);
    });
    p.textContent = nota;
    e.appendChild(ol); e.appendChild(p);
  }
  function alEnviar(canal, codigo, nota) {
    return function (e) {
      if (!enlaces()) { e.preventDefault(); error("mensaje", true); $("mensaje").focus(); return; }
      medir("canal_abierto", { canal: codigo });
      estado(canal, nota);
    };
  }
  $("enviar-wa").addEventListener("click", alEnviar("WhatsApp", "whatsapp", "Recibiremos su solicitud cuando presione enviar en WhatsApp. ¿No se abrió? Envíela por correo o copie el mensaje."));
  $("enviar-correo").addEventListener("click", alEnviar("Correo", "correo", "Recibiremos su solicitud cuando la envíe desde su correo. ¿No se abrió? Copie el mensaje y escríbanos a " + cfg.correo + "."));
  $("mensaje").addEventListener("input", enlaces);

  $("copiar").addEventListener("click", function () {
    var b = this, t = $("mensaje");
    function listo() { b.textContent = "Mensaje copiado"; setTimeout(function () { b.textContent = "Copiar mensaje"; }, 2200); }
    function manual() { t.focus(); t.select(); b.textContent = "Texto seleccionado: cópielo"; }
    if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(listo, manual); else manual();
    medir("mensaje_copiado", {});
  });

  /* Recorrido */
  // Un doble toque no debe saltarse un paso que el visitante no alcanzó a ver
  function reciente() { return performance.now() - ultimoCambio < 350; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    iniciar();
    if (actual === 4 || reciente() || !validar(actual)) return;
    medir("formulario_avance", { paso: actual });
    mostrar(actual + 1);
  });
  $("atras").addEventListener("click", function () { if (!reciente()) mostrar(actual - 1); });
  form.addEventListener("change", function (e) {
    iniciar();
    var t = e.target;
    if (t.name === "necesidad") error("necesidad", false);
    if (t.name === "medio") { $("campo-correo").hidden = t.value !== "correo"; $("campo-telefono").hidden = t.value === "correo"; }
    if (t.id === "reunion") $("campos-reunion").hidden = !t.checked;
    if (t.id === "autorizo") { autorizadoEl = t.checked ? new Date() : null; if (t.checked) error("autorizo", false); }
  });
  form.addEventListener("input", function (e) {
    var id = e.target.id;
    if (id === "mensaje") return;
    if (e.target.dataset.max) contar(id);
    if (e.target.getAttribute("aria-invalid") && !(e.target.dataset.max && excede(id))) error(id, false);
  });

  /* Entradas desde otras secciones: cada una abre la conversación con su contexto */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-necesidad], [data-reunion]");
    if (!a) return;
    iniciar();
    if (a.hasAttribute("data-reunion")) {
      $("reunion").checked = true; $("campos-reunion").hidden = false;
      mostrar(1, true);
    } else {
      var id = a.dataset.necesidad;
      form.querySelector('input[value="' + id + '"]').checked = true;
      error("necesidad", false);
      medir("necesidad_elegida", { necesidad: id });
      mostrar(id === "otra" ? 1 : 2, true); // «otra» se queda en el paso 1 para que la describa
    }
    var enfocar = function () { $("p" + actual).focus({ preventScroll: true }); };
    setTimeout(enfocar, 0);
    // Firefox puede saltar a la sección después y quitar el foco: se devuelve al terminar el salto
    if (a.hash && a.hash !== location.hash) window.addEventListener("hashchange", function () { if (document.activeElement === document.body) enfocar(); }, { once: true });
  });

  window.addEventListener("pagehide", function () { if (iniciado && !finalizado) medir("formulario_abandono", { paso: actual }); });
})();
