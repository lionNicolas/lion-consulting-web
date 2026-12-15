const { test } = require("@playwright/test");
for (const fix of [false, true]) test(`diag fix=${fix}`, async ({ page }) => {
  await page.addInitScript(() => {
    window.__l = [];
    addEventListener("DOMContentLoaded", () => { document.documentElement.style.scrollBehavior = "auto"; });
    for (const t of ["mousedown", "mouseup", "click", "submit"]) addEventListener(t, (e) => {
      const r = document.getElementById("siguiente").getBoundingClientRect();
      window.__l.push(`${t}@${Math.round(performance.now())} blanco=${e.target.id || e.target.className || e.target.tagName} y=${e.clientY} boton=${Math.round(r.top)}-${Math.round(r.bottom)} fuentes=${document.fonts.status} alto=${document.body.scrollHeight}`);
    }, true);
  });
  await page.goto("/#conversacion");
  if (fix) await page.evaluate(() => document.fonts.ready);
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.waitForTimeout(300);
  const ok = await page.locator("#e-necesidad").isVisible();
  console.log(`DIAG fix=${fix} ok=${ok}` + (ok ? "" : " [load=" + (await page.evaluate(() => Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd))) + "] " + (await page.evaluate(() => window.__l)).join(" || ")));
});
