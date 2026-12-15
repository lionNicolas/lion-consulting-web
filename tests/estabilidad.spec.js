// Estabilidad de los toques: reproduce a voluntad lo que antes fallaba de forma esporádica.
const { test, expect } = require("@playwright/test");

// Retiene los archivos de fuente hasta que la prueba decida soltarlos
async function retenerFuentes(page) {
  let soltar;
  const permiso = new Promise((r) => { soltar = r; });
  await page.route(/fonts\.gstatic\.com/, async (r) => { await permiso; await r.continue().catch(() => {}); });
  return soltar;
}
const arriba = (page, sel) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top, sel);

test("una fuente que llega a mitad del toque no lo anula", async ({ page }, info) => {
  const soltar = await retenerFuentes(page);
  await page.goto("/#conversacion", { waitUntil: "domcontentloaded" });
  await expect(page.locator("#formulario")).toBeVisible();
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.getElementById("siguiente").scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(400);
  const caja = await page.locator("#siguiente").boundingBox();
  const antes = await arriba(page, "#siguiente");
  await page.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
  await page.mouse.down();
  soltar();
  await page.waitForTimeout(1500);
  const durante = await arriba(page, "#siguiente");
  await page.mouse.up();
  await page.waitForTimeout(700);
  const recibido = await page.locator("#e-necesidad").isVisible();
  const fuente = await page.evaluate(() => document.fonts.check('400 20px "Bricolage Grotesque"'));
  console.log(`ESTABILIDAD ${info.project.name}: fuente cargada=${fuente}, desplazamiento durante el toque=${(durante - antes).toFixed(1)} px, toque recibido=${recibido}`);
  expect(Math.abs(durante - antes)).toBeLessThanOrEqual(1);
  expect(recibido).toBe(true);
});
