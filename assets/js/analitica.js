/* Capa de medición desacoplada. No envía nada a ningún servicio: solo reparte eventos a los
   proveedores que se registren con Lion.analitica.conectar(fn). Hoy no hay ninguno.
   Solo acepta propiedades de la lista PERMITIDAS y valores cortos tipo código, de modo que un
   nombre, un correo, un teléfono o el texto de un mensaje no puede salir por aquí. */
(function () {
  "use strict";
  var PERMITIDAS = ["origen", "paso", "necesidad", "medio", "canal", "reunion", "modalidad", "tema"];
  var CODIGO = /^[a-z_]{1,30}$/;
  var proveedores = [];

  function registrar(evento, datos) {
    var limpio = {};
    PERMITIDAS.forEach(function (k) {
      var v = datos && datos[k];
      if (typeof v === "boolean" || (typeof v === "number" && v < 10) || (typeof v === "string" && CODIGO.test(v))) limpio[k] = v;
    });
    proveedores.forEach(function (fn) {
      try { fn(evento, limpio); } catch (e) { /* una falla de medición nunca afecta al visitante */ }
    });
  }

  window.Lion.analitica = {
    registrar: registrar,
    conectar: function (fn) { proveedores.push(fn); fn("pagina_vista", {}); }
  };

  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-evento]");
    if (el) registrar(el.dataset.evento, { origen: el.dataset.origen });
  });
})();
