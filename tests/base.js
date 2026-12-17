// Base de todas las pruebas. Si una falla, adjunta la secuencia de toques, desplazamientos y
// llegada de fuentes para conocer la causa. No registra lo que se escribe en los campos.
const base = require("@playwright/test");

exports.expect = base.expect;
exports.test = base.test.extend({
  registro: [async ({ page, javaScriptEnabled }, use, info) => {
    if (javaScriptEnabled !== false) await page.addInitScript(() => {
      const l = (window.__registro = []);
      const nombre = (e) => (e && e.nodeType === 1 ? e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") : String(e && e.nodeName));
      const anotar = (x) => { if (l.length < 600) l.push(Math.round(performance.now()) + " " + x); };
      for (const t of ["pointerdown", "pointerup", "pointercancel", "mousedown", "mouseup", "click", "change", "submit", "focusin"]) {
        addEventListener(t, (e) => {
          const r = e.target.getBoundingClientRect ? e.target.getBoundingClientRect() : {};
          anotar(`${t} en ${nombre(e.target)}` + (e.clientY === undefined ? "" : ` y=${Math.round(e.clientY)} caja=${Math.round(r.top)}..${Math.round(r.bottom)}`) + ` scroll=${Math.round(scrollY)}`);
        }, true);
      }
      addEventListener("scroll", () => anotar("scroll " + Math.round(scrollY)), { passive: true });
      addEventListener("load", () => anotar("load"));
      addEventListener("DOMContentLoaded", () => {
        anotar("DOMContentLoaded");
        document.fonts.addEventListener("loadingdone", () => anotar("fuentes listas, alto=" + document.body.scrollHeight));
        let alto = 0;
        (function vigilar() { const h = document.body.scrollHeight; if (h !== alto) anotar("alto de página=" + (alto = h)); requestAnimationFrame(vigilar); })();
      });
    });
    await use();
    if (info.status !== info.expectedStatus && javaScriptEnabled !== false) {
      const l = await page.evaluate(() => window.__registro || []).catch(() => ["página cerrada"]);
      console.log(`REGISTRO ${info.project.name} «${info.title}»\n   ` + l.slice(-45).join("\n   "));
      await info.attach("registro-de-eventos", { body: l.join("\n"), contentType: "text/plain" });
    }
  }, { auto: true }]
});
