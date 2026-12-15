// Estabilidad de los toques: reproduce a voluntad lo que antes fallaba de forma esporádica.
// Causa: una fuente llegaba entre presionar y soltar, la página se corría y el clic se perdía.
const { test, expect } = require("./base");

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

// Posición del desplazamiento en cada cuadro durante un tiempo; devuelve cuánto se movió después del segundo cuadro
const movimientoPosterior = (page, ms) => page.evaluate((ms) => new Promise((fin) => {
  const y = [], t0 = performance.now();
  (function f() { y.push(scrollY); if (performance.now() - t0 < ms) requestAnimationFrame(f); else fin(Math.max(...y.slice(2)) - Math.min(...y.slice(2))); })();
}), ms);

test("cambiar de paso no deja la página moviéndose bajo el dedo", async ({ page }, info) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await page.goto("/#conversacion");
  await page.waitForTimeout(1500);
  await page.locator('input[value="organizacion"]').check();
  await page.evaluate(() => document.getElementById("siguiente").scrollIntoView({ block: "end", behavior: "instant" }));
  await page.waitForTimeout(800);
  await page.evaluate(() => document.getElementById("siguiente").click());
  const m = await movimientoPosterior(page, 1200);
  console.log(`ESTABILIDAD ${info.project.name}: desplazamiento tras cambiar de paso=${m.toFixed(0)} px`);
  expect(m).toBeLessThanOrEqual(1);
});

test("abrir un enlace directo al formulario no deja la página moviéndose", async ({ page }, info) => {
  await page.goto("/#conversacion");
  const m = await movimientoPosterior(page, 1500);
  console.log(`ESTABILIDAD ${info.project.name}: desplazamiento tras abrir el enlace directo=${m.toFixed(0)} px`);
  expect(m).toBeLessThanOrEqual(1);
});
