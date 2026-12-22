/* Líneas de «Primero entendemos. Después proponemos.»: llegan enredadas, un frente las ordena de
   izquierda a derecha y una luz recorre cada una. Dura unos segundos y queda quieta; con mouse, se
   apartan al paso del cursor. Sin JavaScript o con movimiento reducido queda la imagen fija. */
(function () {
  "use strict";
  var caja = document.querySelector(".hebras");
  if (!caja || !document.documentElement.classList.contains("anima")) return;
  var lienzo = document.createElement("canvas"), c = lienzo.getContext && lienzo.getContext("2d");
  if (!c) return;

  var N = 13, DURACION = 5200, PI2 = Math.PI * 2;
  var ancho = 0, alto = 0, avance = 0, inicio = 0, cuadro = 0, aLaVista = false;
  var alAvanzar = null, manual = false, destino = 1;
  var raton = { x: 0, y: 0, fuerza: 0, meta: 0 };
  var hebras = [];
  // Valores fijos: el dibujo final siempre es el mismo
  function azar(n) { var s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }
  for (var i = 0; i < N; i++) hebras.push({
    base: .1 + .8 * i / (N - 1), f1: 2.2 + 1.6 * azar(i), f2: 4 + 2.5 * azar(i + 40),
    a1: PI2 * azar(i + 80), a2: PI2 * azar(i + 120), giro: 2.4 + 2.6 * azar(i + 160), luz: .3 + .3 * azar(i + 200)
  });

  function suave(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }

  function altura(h, u, p) {
    var final = u > .9 ? 0 : Math.pow(1 - u / .9, 2.1);
    var orden = suave((p * 1.5 - u) / .42);                    // 0 = aún enredada, 1 = el frente ya pasó
    var k = .92 + (final - .92) * orden, resta = Math.pow(1 - p, 2); // el vaivén se apaga al terminar
    var y = h.base + k * ((.5 - h.base) * .75 + .32 * Math.sin(h.f1 * u * PI2 + h.a1 + h.giro * resta * 2) + .125 * Math.sin(h.f2 * u * PI2 + h.a2 - h.giro * resta * 3));
    y = (.5 + .48 * Math.tanh((y - .5) / .48 * 1.05)) * alto; // se curva al acercarse al borde, no se aplana
    if (raton.fuerza > .004) {
      var dx = (u * ancho - raton.x) / 130, dy = y - raton.y;
      y += raton.fuerza * 26 * Math.exp(-dx * dx) * (dy < 0 ? -1 : 1) * Math.exp(-dy * dy / 6000);
    }
    return y;
  }
  function trazar(h, p, desde, hasta) {
    var pasos = Math.max(2, Math.ceil((hasta - desde) * ancho / 7));
    c.beginPath();
    for (var j = 0; j <= pasos; j++) { var u = desde + (hasta - desde) * j / pasos; c.lineTo(u * ancho, altura(h, u, p)); }
    c.stroke();
  }
  function dibujar(p) {
    if (alAvanzar) alAvanzar(p);
    c.clearRect(0, 0, ancho, alto);
    var frente = p * 1.5, color = c.createLinearGradient(0, 0, ancho, 0);
    // Detrás del frente, dorado pleno; delante, dorado apagado
    var a = Math.min(1, Math.max(0, frente - .3)), b = Math.min(1, frente);
    color.addColorStop(0, "rgba(201,170,82,.8)"); color.addColorStop(a, "rgba(201,170,82,.95)");
    color.addColorStop(b, p >= 1 ? "rgba(201,170,82,.95)" : "rgba(201,170,82,.38)"); color.addColorStop(1, p >= 1 ? "rgba(201,170,82,.95)" : "rgba(201,170,82,.38)");
    c.globalAlpha = manual ? 1 : suave(p / .12);
    c.lineWidth = 1.1; c.strokeStyle = color;
    hebras.forEach(function (h) { trazar(h, p, 0, 1); });
    c.globalAlpha = 1;
    if (p >= 1 || manual) return; // las luces solo acompañan el recorrido automático
    c.lineWidth = 2;
    hebras.forEach(function (h) {
      var cabeza = (p - h.luz) / (1 - h.luz) * 1.25, cola = cabeza - .2;
      if (cabeza <= 0 || cola >= 1) return;
      var g = c.createLinearGradient(cola * ancho, 0, cabeza * ancho, 0);
      g.addColorStop(0, "rgba(255,244,208,0)"); g.addColorStop(.85, "rgba(255,244,208,.95)"); g.addColorStop(1, "rgba(255,244,208,0)");
      c.strokeStyle = g;
      trazar(h, p, Math.max(0, cola), Math.min(1, cabeza));
    });
  }

  function pedir() { if (!cuadro && aLaVista) cuadro = requestAnimationFrame(paso); }
  function paso(t) {
    cuadro = 0;
    if (manual) {
      avance += (destino - avance) * .14;
      if (Math.abs(destino - avance) < .002) avance = destino;
    } else if (avance < 1) {
      if (!inicio) inicio = t - avance * DURACION;
      avance = Math.min(1, (t - inicio) / DURACION);
    }
    raton.fuerza += (raton.meta - raton.fuerza) * .09;
    if (raton.meta === 0 && raton.fuerza < .004) raton.fuerza = 0;
    dibujar(avance);
    if ((manual ? avance !== destino : avance < 1) || raton.meta || raton.fuerza) pedir();
  }
  function medir() {
    var r = caja.getBoundingClientRect(), d = Math.min(window.matchMedia("(pointer:coarse)").matches ? 1.5 : 2, window.devicePixelRatio || 1);
    if (!r.width || (Math.round(r.width) === ancho && Math.round(r.height) === alto)) return;
    ancho = Math.round(r.width); alto = Math.round(r.height);
    lienzo.width = ancho * d; lienzo.height = alto * d;
    c.setTransform(d, 0, 0, d, 0, 0);
    dibujar(avance);
  }

  caja.appendChild(lienzo);
  caja.classList.add("viva");
  medir();
  if ("ResizeObserver" in window) new ResizeObserver(medir).observe(caja); else window.addEventListener("resize", medir);

  /* Empieza cuando la mayor parte se ve, se detiene fuera de la pantalla y vuelve a contarse al regresar */
  new IntersectionObserver(function (es) {
    var e = es[es.length - 1];
    if (!e.isIntersecting) { aLaVista = false; cancelAnimationFrame(cuadro); cuadro = 0; inicio = 0; raton.meta = raton.fuerza = 0; if (avance >= 1 && !manual) { avance = 0; document.querySelector(".pasos").classList.remove("recorre"); } return; }
    if (e.intersectionRatio < .6 || aLaVista) return;
    aLaVista = true; inicio = 0;
    document.querySelector(".pasos").classList.add("recorre");
    pedir();
  }, { threshold: [0, .6] }).observe(caja);

  /* El visitante ordena las líneas: con el control, o tocando un paso */
  var control = document.getElementById("orden"), pasos = document.querySelectorAll(".pasos li"), actual = -1;
  alAvanzar = function (p) {
    if (!manual) control.value = Math.round(p * 100);
    control.style.setProperty("--v", (manual ? control.value : p * 100) + "%");
    var n = p >= .985 ? 3 : p >= .66 ? 2 : p >= .33 ? 1 : 0;
    if (n === actual) return;
    actual = n;
    Array.prototype.forEach.call(pasos, function (li, i) { li.classList.toggle("alcanzado", i <= n); li.classList.toggle("actual", i === n); });
    control.setAttribute("aria-valuetext", "Paso " + (n + 1) + " de 4: " + pasos[n].querySelector("h3").textContent);
  };
  function ordenar(v) {
    manual = true; destino = v; control.value = Math.round(v * 100);
    document.querySelector(".pasos").classList.remove("recorre");
    aLaVista = true; pedir();
  }
  control.addEventListener("input", function () { avance = control.value / 100; ordenar(avance); }); // al arrastrar, sin demora
  Array.prototype.forEach.call(pasos, function (li, i) { li.addEventListener("click", function () { ordenar([0, .4, .72, 1][i]); }); });
  document.getElementById("ordenar").hidden = false;
  document.querySelector(".pasos").classList.add("tocables");
  alAvanzar(avance);

  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    caja.addEventListener("pointermove", function (e) {
      var r = caja.getBoundingClientRect();
      raton.x = e.clientX - r.left; raton.y = e.clientY - r.top; raton.meta = 1;
      pedir();
    }, { passive: true });
    caja.addEventListener("pointerleave", function () { raton.meta = 0; pedir(); });
  }
})();
