/* Movimiento: revelado al desplazarse y luz del grabado. Si el visitante pide movimiento
   reducido o el navegador no tiene IntersectionObserver, todo queda visible desde el inicio. */
(function () {
  "use strict";
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducido || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("anima");

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10%" });
  Array.prototype.forEach.call(document.querySelectorAll(".revela"), function (el) { io.observe(el); });

  /* El giro se detiene cuando la portada no está a la vista */
  var grabado = document.getElementById("grabado"), portada = document.getElementById("inicio");
  new IntersectionObserver(function (es) {
    grabado.classList.toggle("pausa", !es[es.length - 1].isIntersecting);
  }).observe(portada);

  /* En equipos con mouse, una luz sigue el cursor: en la portada y dentro de cada tarjeta */
  if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  var tarjeta = null, tx = 0, ty = 0, enCurso = false;
  document.addEventListener("pointermove", function (e) {
    tarjeta = e.target.closest ? e.target.closest(".valores>div, .pasos li, .frentes li, .frases, .canales") : null;
    if (!tarjeta) return;
    tx = e.clientX; ty = e.clientY;
    if (enCurso) return;
    enCurso = true;
    requestAnimationFrame(function () {
      enCurso = false;
      if (!tarjeta) return;
      var r = tarjeta.getBoundingClientRect();
      tarjeta.style.setProperty("--mx", (tx - r.left).toFixed(0) + "px");
      tarjeta.style.setProperty("--my", (ty - r.top).toFixed(0) + "px");
    });
  }, { passive: true });
  var pendiente = false, x = 0, y = 0;
  portada.addEventListener("pointermove", function (e) {
    x = e.clientX; y = e.clientY;
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(function () {
      pendiente = false;
      var r = grabado.getBoundingClientRect();
      grabado.style.setProperty("--lx", ((x - r.left - r.width / 2) * 0.38).toFixed(0) + "px");
      grabado.style.setProperty("--ly", ((y - r.top - r.height / 2) * 0.38).toFixed(0) + "px");
    });
  }, { passive: true });
})();
