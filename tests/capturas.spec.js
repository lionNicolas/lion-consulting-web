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
});
