// Capturas para la revisión. Se ejecutan solo con CAPTURAS=1
const { test } = require("@playwright/test");
test.skip(!process.env.CAPTURAS, "Solo a pedido");
test("capturas", async ({ page }, info) => {
  const n = (x) => `capturas/${info.project.name}-${x}.png`;
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: n("portada") });
  await page.evaluate(() => document.querySelectorAll(".revela,.hebras").forEach((e) => e.classList.add("visto")));
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 120)); } scrollTo({ top: 0, behavior: "instant" }); });
  await page.waitForTimeout(3000);
  await page.screenshot({ path: n("completa"), fullPage: true });
  // Autorización en el formulario principal y en el Gestor, con el aviso visible
  await page.goto("/#conversacion");
  await page.locator("input[value=organizacion]").check();
  for (let i = 0; i < 2; i++) { await page.waitForTimeout(500); await page.locator("#siguiente").click(); }
  await page.getByLabel("Su nombre").fill("Persona de Prueba");
  await page.getByLabel("Número telefónico").fill("300 000 0000");
  await page.waitForTimeout(900);
  await page.locator("#conversacion").screenshot({ path: n("autorizacion") });
  await page.locator("#autorizo").check();
  await page.locator("#siguiente").click();
  await page.waitForTimeout(900);
  await page.locator("#conversacion").screenshot({ path: n("revision") });
  await page.goto("/gestor/");
  await page.getByRole("button", { name: "Solicitar demo" }).click();
  await page.waitForTimeout(900);
  await page.locator("#demo-form").screenshot({ path: n("gestor") });
});
