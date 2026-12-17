/* Redacción de mensajes, validaciones y enlaces de contacto. Funciones puras, sin DOM. */
(function () {
  "use strict";
  var cfg = window.Lion.config;

  // Quita caracteres de control e invisibles que alteran la dirección del texto; conserva saltos de línea
  function limpiar(texto) {
    return String(texto || "")
      .replace(/\r\n?/g, "\n")
      .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, " ")
      .replace(/ {2,}/g, " ").replace(/\n{3,}/g, "\n\n")
      .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])/g, "").replace(/(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "$1") // emojis partidos: romperían el enlace
      .trim();
  }
  function enLinea(texto) { return limpiar(texto).replace(/\s*\n\s*/g, " "); }

  function telefonoValido(t) {
    t = String(t).trim();
    var d = t.replace(/\D/g, "");
    if (!/^\+?[\d\s().-]+$/.test(t)) return false;
    return t.charAt(0) === "+" ? d.length >= 8 && d.length <= 15 : d.length === 10 || (d.length === 12 && d.slice(0, 2) === "57");
  }
  function correoValido(c) { return /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(String(c).trim()); }

  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function manana() { var d = new Date(); d.setDate(d.getDate() + 1); return iso(d); }
  function fechaLarga(f) {
    var p = f.split("-");
    return new Date(+p[0], p[1] - 1, +p[2]).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
  function fechaHora(d) {
    return d.toLocaleString("es-CO", { timeZone: "America/Bogota", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
  }
  function textoNecesidad(id) {
    var n = cfg.necesidades.filter(function (x) { return x.id === id; })[0];
    return n ? n.texto : "";
  }

  function componer(r) {
    var medios = { whatsapp: "WhatsApp", llamada: "llamada", correo: "correo" };
    var empresa = enLinea(r.empresa), detalle = limpiar(r.detalle), situacion = limpiar(r.situacion);
    var l = ["Hola, soy " + enLinea(r.nombre) + (empresa ? ", de " + empresa : "") + ". Me gustaría conversar con Lion Consulting sobre nuestra empresa.", ""];
    l.push("Necesidad: " + textoNecesidad(r.necesidad));
    if (detalle) l.push("En mis palabras: " + detalle);
    if (r.tipo) l.push("Tipo de organización: " + r.tipo);
    if (situacion) l.push("Situación actual: " + situacion);
    if (r.reunion) {
      l.push("", "Solicito una reunión " + r.modalidad + (r.fecha ? ", de preferencia el " + fechaLarga(r.fecha) : "") + (r.franja ? ", " + r.franja : "") + ". Espero la confirmación del horario.");
    }
    l.push("", "Pueden contactarme por " + medios[r.medio] + ": " + enLinea(r.medio === "correo" ? r.correo : r.telefono));
    if (r.autorizadoEl) l.push("", "Autorización de datos: sí, versión " + cfg.autorizacion.version + ", " + fechaHora(r.autorizadoEl) + " (hora de Colombia)");
    return l.join("\n");
  }

  window.Lion.mensajes = {
    limpiar: limpiar,
    telefonoValido: telefonoValido,
    correoValido: correoValido,
    manana: manana,
    textoNecesidad: textoNecesidad,
    componer: componer,
    enlaceWhatsApp: function (texto) { return "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(texto); },
    enlaceCorreo: function (asunto, texto) {
      return "mailto:" + cfg.correo + "?subject=" + encodeURIComponent(asunto) + "&body=" + encodeURIComponent(texto.replace(/\n/g, "\r\n"));
    }
  };
})();
