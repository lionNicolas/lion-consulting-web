/* Conversación guiada: tres pasos, revisión editable y envío por el canal que elija el visitante.
   Las respuestas viven solo en la página; no se guardan ni se envían a ningún servidor. */
(function () {
  "use strict";
  var cfg = window.Lion.config, msj = window.Lion.mensajes, medir = window.Lion.analitica.registrar;
  var $ = function (id) { return document.getElementById(id); };
  var form = $("formulario"), pasos = form.querySelectorAll(".paso");
  var actual = 1, iniciado = false, finalizado = false, generado = "";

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
      situacion: $("situacion").value, nombre: $("nombre").value, medio: elegido("medio"), telefono: $("telefono").value,
      correo: $("correo").value, reunion: $("reunion").checked, modalidad: elegido("modalidad"), fecha: $("fecha").value, franja: $("franja").value
    };
  }

  function error(id, hay) {
    $("e-" + id).hidden = !hay;
    var c = $(id);
    if (c) { if (hay) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid"); }
    return hay;
  }
  function validar(paso) {
    var r = respuestas(), fallas = [];
    function revisar(id, mal, foco) { if (error(id, mal)) fallas.push(foco || $(id)); }
    if (paso === 1) revisar("necesidad", !r.necesidad, form.querySelector('input[name="necesidad"]'));
    if (paso === 3) {
      revisar("nombre", !msj.limpiar(r.nombre));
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
    if ($("conversacion").getBoundingClientRect().top < 0) $("conversacion").scrollIntoView();
  }
  function iniciar() { if (!iniciado) { iniciado = true; medir("formulario_inicio", {}); } }

  /* Revisión. Si el visitante editó el texto y no cambió sus respuestas, se conserva su edición */
  function preparar() {
    var r = respuestas(), texto = msj.componer(r);
    if (texto !== generado) { generado = texto; $("mensaje").value = texto; }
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
  function enlaces() {
    var t = msj.limpiar($("mensaje").value, 2400);
    $("enviar-wa").href = msj.enlaceWhatsApp(t);
    $("enviar-correo").href = msj.enlaceCorreo($("reunion").checked ? "Solicitud de reunión" : "Solicitud de contacto", t);
    if (t) error("mensaje", false);
    return t;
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
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    iniciar();
    if (actual === 4 || !validar(actual)) return;
    medir("formulario_avance", { paso: actual });
    mostrar(actual + 1);
  });
  $("atras").addEventListener("click", function () { mostrar(actual - 1); });
  form.addEventListener("change", function (e) {
    iniciar();
    var t = e.target;
    if (t.name === "necesidad") error("necesidad", false);
    if (t.name === "medio") { $("campo-correo").hidden = t.value !== "correo"; $("campo-telefono").hidden = t.value === "correo"; }
    if (t.id === "reunion") $("campos-reunion").hidden = !t.checked;
    if (t.id === "autorizo" && t.checked) error("autorizo", false);
  });
  form.addEventListener("input", function (e) { if (e.target.getAttribute("aria-invalid")) error(e.target.id, false); });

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
    setTimeout(function () { $("p" + actual).focus({ preventScroll: true }); }, 0);
  });

  window.addEventListener("pagehide", function () { if (iniciado && !finalizado) medir("formulario_abandono", { paso: actual }); });
})();
