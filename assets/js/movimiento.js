/* Movimiento: revelado al desplazarse y luz del grabado. Si el visitante pide movimiento
   reducido o el navegador no tiene IntersectionObserver, todo queda visible desde el inicio. */
(function () {
  "use strict";
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducido || !("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("anima");
  addEventListener("load", function () { setTimeout(function () { document.documentElement.classList.add("suave"); }, 300); });

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10%" });
  Array.prototype.forEach.call(document.querySelectorAll(".revela, .hebras"), function (el) { io.observe(el); });

  /* El giro se detiene cuando la portada no está a la vista */
  var grabado = document.getElementById("grabado"), portada = document.getElementById("inicio");
  new IntersectionObserver(function (es) {
    grabado.classList.toggle("pausa", !es[es.length - 1].isIntersecting);
  }).observe(portada);

  /* En equipos con mouse, la luz sigue el cursor con suavidad */
  if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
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
