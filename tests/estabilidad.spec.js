// Estabilidad de los toques: reproduce a voluntad lo que antes fallaba de forma esporádica.
// Causa: una fuente llegaba entre presionar y soltar, la página se corría y el clic se perdía.
const { test, expect } = require("@playwright/test");

const FUENTES = { titulares: /fonts\.gstatic\.com\/s\/bricolage/, texto: /fonts\.gstatic\.com\/s\/hanken/, ambas: /fonts\.gstatic\.com/ };

for (const [cual, patron] of Object.entries(FUENTES)) {
  test(`una fuente que llega a mitad del toque no lo anula (${cual})`, async ({ page }, info) => {
    let soltar;
    const permiso = new Promise((r) => { soltar = r; });
    await page.route(patron, async (r) => { await permiso; await r.continue().catch(() => {}); });
    await page.goto("/#conversacion", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#formulario")).toBeVisible();
    await page.waitForTimeout(1500);
    await page.evaluate(() => document.getElementById("siguiente").scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(400);
    // Registra el mayor movimiento del botón, cuadro por cuadro
    await page.evaluate(() => {
      const b = document.getElementById("siguiente"), y0 = b.getBoundingClientRect().top;
      window.__max = 0;
      (function medir() { window.__max = Math.max(window.__max, Math.abs(b.getBoundingClientRect().top - y0)); requestAnimationFrame(medir); })();
    });
    const caja = await page.locator("#siguiente").boundingBox();
    await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
    await page.mouse.down();
    soltar();
    await page.waitForTimeout(1500);
    const durante = await page.evaluate(() => window.__max);
    await page.mouse.up();
    await page.waitForTimeout(1200);
    const recibido = await page.locator("#e-necesidad").isVisible();
    console.log(`ESTABILIDAD ${info.project.name} (${cual}): movimiento durante el toque=${durante.toFixed(1)} px, toque recibido=${recibido}`);
    expect(durante).toBeLessThanOrEqual(1);
    expect(recibido).toBe(true);
  });
}
