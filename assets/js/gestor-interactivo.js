/* Prueba y calculadora del Gestor de Facturas. Es una demostración con datos ficticios: no se
   conecta al producto, no envía ni guarda nada. No toca el formulario de la demo. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pesos = function (n) { return n.toLocaleString("es-CO"); };
  function crear(etiqueta, texto, clase) {
    var e = document.createElement(etiqueta);
    if (texto !== undefined) e.textContent = texto;
    if (clase) e.className = clase;
    return e;
  }

  /* Facturas de ejemplo: base, IVA del 19 % y retención del 2,5 % por compras */
  var CUENTAS = { "519530": "Útiles y papelería", "519525": "Aseo y cafetería", "514515": "Mantenimiento de equipo" };
  var FACTURAS = [
    { proveedor: "Papelería Demo", numero: "DEMO-001", items: [["Resmas papel carta × 50", 1250000], ["Tóner impresora × 4", 840000]], cuenta: "519530" },
    { proveedor: "Aseo Demo", numero: "DEMO-002", items: [["Insumos de aseo", 1100000], ["Café y azúcar", 500000]], cuenta: "519525" },
    { proveedor: "Repuestos Demo", numero: "DEMO-003", items: [["Kit de mantenimiento", 2400000], ["Filtros × 8", 800000]], cuenta: "514515" }
  ];
  var DESTINOS = ["World Office", "SAP Business One", "Excel"];
  var actual = 0, destino = 0, leidas = {}, leyendo = null;

  function valores(f) {
    var base = f.items.reduce(function (s, i) { return s + i[1]; }, 0), iva = Math.round(base * .19), rete = Math.round(base * .025);
    return { base: base, iva: iva, rete: rete, total: base + iva, neto: base + iva - rete };
  }
  function grupo(caja, textos, elegido, alElegir) {
    textos.forEach(function (t, i) {
      var b = crear("button", t);
      b.type = "button"; b.setAttribute("aria-pressed", i === elegido ? "true" : "false");
      b.addEventListener("click", function () {
        Array.prototype.forEach.call(caja.children, function (o, j) { o.setAttribute("aria-pressed", j === i ? "true" : "false"); });
        alElegir(i);
      });
      caja.appendChild(b);
    });
  }

  function pintarHoja() {
    var f = FACTURAS[actual], v = valores(f), dl = $("h-lineas");
    $("h-proveedor").textContent = f.proveedor; $("h-numero").textContent = "Factura " + f.numero;
    dl.textContent = "";
    f.items.concat([["IVA 19 %", v.iva], ["Total", v.total]]).forEach(function (l, i, todas) {
      var d = crear("div", undefined, i === todas.length - 1 ? "total" : "");
      d.appendChild(crear("dt", l[0])); d.appendChild(crear("dd", pesos(l[1])));
      dl.appendChild(d);
    });
  }
  function fila(cuenta, debito, credito, clase) {
    var tr = crear("tr", undefined, clase), th = crear("th");
    th.scope = "row";
    if (typeof cuenta === "string") th.textContent = cuenta; else th.appendChild(cuenta);
    tr.appendChild(th);
    tr.appendChild(crear("td", debito ? pesos(debito) : "")); tr.appendChild(crear("td", credito ? pesos(credito) : ""));
    $("r-filas").appendChild(tr);
  }
  function selector(f) {
    var s = crear("select");
    s.setAttribute("aria-label", "Cuenta para " + f.proveedor);
    Object.keys(CUENTAS).forEach(function (c) { var o = crear("option", c + " " + CUENTAS[c]); o.value = c; o.selected = c === f.cuenta; s.appendChild(o); });
    s.addEventListener("change", function () {
      f.cuenta = s.value;
      $("aviso").textContent = "Aprendido: las próximas facturas de " + f.proveedor + " irán a la cuenta " + s.value + ".";
    });
    return s;
  }
  function listo() { $("aviso").textContent = "Cuadrado y listo para " + DESTINOS[destino] + "."; }
  function pintarRegistro(animar) {
    var f = FACTURAS[actual], v = valores(f), hay = leidas[actual];
    $("vacio").hidden = !!hay; $("r-tabla").hidden = !hay;
    $("leer").textContent = hay ? "Leer otra vez" : "Leer factura";
    $("r-filas").textContent = ""; $("aviso").textContent = "";
    $("r-tabla").classList.toggle("entra", !!animar);
    if (!hay) return;
    fila(selector(f), v.base, 0);
    fila("240810 IVA descontable", v.iva, 0);
    fila("236540 Retención 2,5 %", 0, v.rete);
    fila("220505 Proveedores", 0, v.neto);
    fila("Sumas iguales", v.total, v.total, "sumas");
    listo();
  }
  function detener() { clearTimeout(leyendo); leyendo = null; $("hoja").classList.remove("leyendo"); $("leer").disabled = false; }

  grupo($("elegir"), FACTURAS.map(function (f) { return f.proveedor; }), 0, function (i) { detener(); actual = i; pintarHoja(); pintarRegistro(false); });
  grupo($("destinos"), DESTINOS, 0, function (i) { destino = i; if (leidas[actual]) listo(); });
  $("leer").addEventListener("click", function () {
    if (leyendo) return;
    var cual = actual;
    leidas[cual] = false; pintarRegistro(false);
    $("leer").textContent = "Leyendo…"; $("hoja").classList.add("leyendo");
    leyendo = setTimeout(function () { detener(); leidas[cual] = true; pintarRegistro(true); }, quieto ? 0 : 1300);
  });
  pintarHoja(); pintarRegistro(false);
  $("mesa").hidden = false;

  /* Calculadora: solo multiplica lo que indica la persona */
  var facturas = $("t-facturas"), minutos = $("t-minutos");
  function calcular() {
    var horas = facturas.value * minutos.value / 60, dec = function (n) { return n.toLocaleString("es-CO", { maximumFractionDigits: n < 10 ? 1 : 0 }); };
    $("o-facturas").textContent = pesos(+facturas.value); $("o-minutos").textContent = minutos.value;
    $("t-horas").textContent = dec(horas);
    $("t-jornadas").textContent = "Son " + dec(horas / 8) + " jornadas de 8 horas dedicadas a digitar.";
    [facturas, minutos].forEach(function (c) { c.style.setProperty("--v", (c.value - c.min) / (c.max - c.min) * 100 + "%"); });
  }
  facturas.addEventListener("input", calcular); minutos.addEventListener("input", calcular);
  calcular();

  /* Con mouse, una luz dorada sigue el cursor dentro de las tarjetas */
  if (!quieto && window.matchMedia("(hover:hover) and (pointer:fine)").matches) document.addEventListener("pointermove", function (e) {
    var t = e.target.closest && e.target.closest(".point,.marks b,form,.registro");
    if (!t) return;
    var r = t.getBoundingClientRect();
    t.style.setProperty("--mx", Math.round(e.clientX - r.left) + "px"); t.style.setProperty("--my", Math.round(e.clientY - r.top) + "px");
  }, { passive: true });
})();
