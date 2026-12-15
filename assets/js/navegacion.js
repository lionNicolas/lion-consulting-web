/* Cabecera, menú móvil, barra de contacto y enlaces que dependen de la configuración. */
(function () {
  "use strict";
  var cfg = window.Lion.config, msj = window.Lion.mensajes;
  var $ = function (id) { return document.getElementById(id); };
  var todos = function (s, fn) { Array.prototype.forEach.call(document.querySelectorAll(s), fn); };

  /* Las fuentes cargan sin frenar el primer dibujo; el respaldo de base.css ocupa el mismo espacio */
  $("fuentes").media = "all";

  /* Contactos: el HTML trae enlaces válidos sin JavaScript; aquí se alinean con la configuración */
  todos("[data-wa]", function (a) { a.href = msj.enlaceWhatsApp(cfg.mensajes[a.dataset.wa] || cfg.mensajes.general); });
  todos("[data-correo]", function (a) { a.href = "mailto:" + cfg.correo; a.querySelector("b").textContent = cfg.correo; });
  todos("[data-tel]", function (a) {
    var t = cfg.telefonos[a.dataset.tel];
    if (!t) { a.parentNode.hidden = true; return; }
    a.href = "tel:" + t.numero;
    a.querySelector("span").textContent = "Llamar a " + t.nombre;
    a.querySelector("b").textContent = t.visible;
  });
  if (cfg.politicaDatos) todos("[data-privacidad]", function (a) { a.href = cfg.politicaDatos; a.hidden = false; });

  /* Enlaces antiguos que pudieron compartirse con el diseño anterior */
  var anteriores = { "#servicios": "#necesidades", "#por-que": "#nosotros", "#cotizacion": "#contacto", "#gestor": "gestor/index.html" };
  if (anteriores[location.hash]) location.replace(anteriores[location.hash]);

  /* Menú móvil: <dialog> aporta el foco atrapado y el cierre con Escape */
  var menu = $("menu-movil"), abrir = $("abrir-menu");
  if (menu.showModal) {
    abrir.hidden = false;
    abrir.addEventListener("click", function () { menu.showModal(); });
    $("cerrar-menu").addEventListener("click", function () { menu.close(); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.close(); });
    window.matchMedia("(min-width:961px)").addEventListener("change", function (e) { if (e.matches && menu.open) menu.close(); });
  }

  var cabecera = $("cabecera"), barra = $("barra-movil"), enPortada = true, enContacto = false;
  function pintarBarra() { barra.hidden = enPortada || enContacto; }
  function alDesplazar() { cabecera.classList.toggle("fija", window.scrollY > 24); }
  window.addEventListener("scroll", alDesplazar, { passive: true });
  alDesplazar();

  if (!("IntersectionObserver" in window)) return;
  new IntersectionObserver(function (es) { enPortada = es[es.length - 1].isIntersecting; pintarBarra(); }, { rootMargin: "-40% 0px 0px" }).observe($("inicio"));
  new IntersectionObserver(function (es) { enContacto = es[es.length - 1].isIntersecting; pintarBarra(); }).observe($("contacto"));

  /* Sección actual en el menú */
  var enlaces = document.querySelectorAll(".menu a");
  var visor = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      Array.prototype.forEach.call(enlaces, function (a) {
        if (a.hash === "#" + e.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50%" });
  todos("main > section", function (s) { visor.observe(s); });
})();
