/* Interacción de la página principal que no depende de las animaciones. */
(function () {
  "use strict";
  /* Pista de cada necesidad: qué se haría primero. Con mouse o teclado; el enlace funciona igual sin ella */
  var PISTAS = {
    organizacion: "Revisamos sus estados financieros, presupuestos y flujo de caja.",
    cumplimiento: "Ordenamos sus obligaciones nacionales, distritales y municipales.",
    crecimiento: "Convertimos sus cifras en indicadores para decidir.",
    acompanamiento: "Su caso lo ve un mismo equipo contable, tributario y financiero.",
    procesos: "Buscamos qué tareas se pueden simplificar o automatizar.",
    otra: "Cuéntenos el caso y definimos juntos el alcance.",
    gestor: "Lee las facturas del correo y deja listo el registro contable."
  };
  var pista = document.getElementById("pista"), texto = pista.querySelector("span"), lista = document.querySelector(".frases");
  function mostrar(e) {
    var a = e.target.closest("a");
    if (!a) return;
    var t = PISTAS[a.dataset.necesidad || "gestor"];
    if (!t || texto.textContent === t) return;
    texto.textContent = t;
    pista.classList.remove("nueva"); void pista.offsetWidth; pista.classList.add("nueva");
  }
  if (window.matchMedia("(min-width:901px)").matches) {
    pista.hidden = false;
    texto.textContent = "Pase por una frase para ver el primer paso.";
    lista.addEventListener("pointerover", mostrar);
    lista.addEventListener("focusin", mostrar);
  }

  /* Tarjetas de Nosotros: al abrir una se cierran las demás */
  var detalles = document.querySelectorAll(".valores details");
  Array.prototype.forEach.call(detalles, function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) Array.prototype.forEach.call(detalles, function (o) { if (o !== d) o.open = false; });
    });
  });

  /* Portada: al tocar el escudo, el grabado da una vuelta */
  var grabado = document.getElementById("grabado");
  document.getElementById("inicio").addEventListener("click", function (e) {
    if (e.target.closest("a") || !document.documentElement.classList.contains("anima")) return;
    var r = grabado.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
    if (Math.sqrt(dx * dx + dy * dy) > r.width * .17 || !grabado.animate) return;
    grabado.animate([{ transform: "none" }, { transform: "scale(1.06) rotate(40deg)", offset: .55 }, { transform: "none" }], { duration: 1500, easing: "cubic-bezier(.3,.8,.3,1)" });
  });
})();
