/* Fuentes de marca sin saltos bajo el dedo. Se descargan aparte y se aplican juntas, de una sola
   vez, cuando el visitante lleva un instante quieto. Antes, si una llegaba entre presionar y
   soltar, la página se corría y el toque se perdía (ver docs/PRUEBAS.md). */
(function () {
  "use strict";
  var QUIETUD = 300, hoja = document.getElementById("fuentes"), raiz = document.documentElement;
  if (!document.fonts || !document.fonts.load) { hoja.media = "all"; raiz.classList.add("con-fuentes"); return; }

  var ultimo = -QUIETUD, presionado = false, pedido = false;
  function actividad() { ultimo = performance.now(); }
  ["scroll", "wheel", "pointermove", "touchmove", "keydown", "focusin"].forEach(function (t) { addEventListener(t, actividad, { passive: true, capture: true }); });
  ["pointerdown", "mousedown", "touchstart"].forEach(function (t) { addEventListener(t, function () { presionado = true; actividad(); }, { passive: true, capture: true }); });
  ["pointerup", "pointercancel", "mouseup", "touchend", "touchcancel", "blur"].forEach(function (t) { addEventListener(t, function () { presionado = false; actividad(); }, { passive: true, capture: true }); });

  function aplicar() {
    if (presionado || performance.now() - ultimo < QUIETUD) { setTimeout(aplicar, 100); return; }
    // Conserva en su sitio lo que el visitante está mirando o llenando
    var foco = document.activeElement, ancla = foco && foco !== document.body ? foco : document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    var antes = ancla && ancla.getBoundingClientRect().top;
    raiz.style.overflowAnchor = "none";
    raiz.classList.add("con-fuentes");
    if (ancla && scrollY > 0) scrollBy({ top: ancla.getBoundingClientRect().top - antes, behavior: "instant" });
    requestAnimationFrame(function () { raiz.style.overflowAnchor = ""; });
  }
  function pedir() {
    if (pedido) return;
    pedido = true;
    Promise.all([document.fonts.load('400 1em "Bricolage Grotesque"'), document.fonts.load('400 1em "Hanken Grotesk"')])
      .then(function (r) { if (r[0].length && r[1].length) aplicar(); }, function () { /* sin red: queda el respaldo */ });
  }
  hoja.addEventListener("load", pedir);
  var lista = !!hoja.sheet;
  hoja.media = "all";
  if (lista) pedir();
})();
