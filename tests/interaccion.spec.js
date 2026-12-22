// Interacción de la página principal y del Gestor
const { test, expect } = require("./base");
const { AxeBuilder } = require("@axe-core/playwright");
const axe = async (page, zona) => {
  const r = await new AxeBuilder({ page }).options({ preload: false }).include(zona).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  expect(r.violations.map((v) => v.id + ": " + v.nodes.map((n) => n.target).join(" | "))).toEqual([]);
};

test("el control ordena las líneas y marca el paso, también con teclado", async ({ page }) => {
  await page.goto("/");
  const c = page.locator("#orden");
  await c.focus();
  await page.keyboard.press("Home");
  await expect(c).toHaveAttribute("aria-valuetext", "Paso 1 de 4: Conversación");
  await expect(page.locator(".pasos li.alcanzado")).toHaveCount(1);
  await page.keyboard.press("End");
  await expect(c).toHaveAttribute("aria-valuetext", "Paso 4 de 4: Acompañamiento");
  await expect(page.locator(".pasos li.alcanzado")).toHaveCount(4);
});

test("las tarjetas de Nosotros se abren de a una", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Qué abarca").click();
  await expect(page.getByText("Auditoría y revisoría fiscal", { exact: true })).toBeVisible();
  await page.getByText("Cómo lo hacemos").click();
  await expect(page.locator(".valores details[open]")).toHaveCount(1);
});

test("Gestor: la prueba lee, cuadra y recuerda la cuenta", async ({ page }) => {
  await page.goto("/gestor/");
  await expect(page.locator("#vacio")).toBeVisible();
  for (const [nombre, total] of [["Papelería Demo", "2.487.100"], ["Aseo Demo", "1.904.000"], ["Repuestos Demo", "3.808.000"]]) {
    await page.getByRole("button", { name: nombre }).click();
    await page.getByRole("button", { name: "Leer factura" }).click();
    await expect(page.locator("#aviso")).toHaveText("Cuadrado y listo para World Office.");
    const filas = await page.locator("#r-filas tr").evaluateAll((trs) => trs.map((t) => [...t.querySelectorAll("td")].map((d) => +d.textContent.replace(/\D/g, ""))));
    const suma = (k) => filas.slice(0, -1).reduce((s, f) => s + f[k], 0);
    expect(suma(0), nombre).toBe(suma(1));
    await expect(page.locator("#r-filas .sumas td").first()).toHaveText(total);
  }
  await page.locator("#r-filas select").selectOption("519530");
  await expect(page.locator("#aviso")).toContainText("Aprendido");
  await page.getByRole("button", { name: "Aseo Demo" }).click();
  await page.getByRole("button", { name: "Repuestos Demo" }).click();
  await expect(page.locator("#r-filas select")).toHaveValue("519530");
  await page.getByRole("button", { name: "SAP Business One" }).click();
  await expect(page.locator("#aviso")).toHaveText("Cuadrado y listo para SAP Business One.");
});

test("Gestor: la calculadora multiplica lo que indica la persona", async ({ page }) => {
  await page.goto("/gestor/");
  await expect(page.locator("#t-horas")).toHaveText("25");
  await page.locator("#t-facturas").fill("600");
  await page.locator("#t-minutos").fill("10");
  await expect(page.locator("#t-horas")).toHaveText("100");
  await expect(page.locator("#t-jornadas")).toContainText("13 jornadas");
});

test("lo nuevo es accesible y no desborda", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/gestor/");
  await page.getByRole("button", { name: "Leer factura" }).click();
  await expect(page.locator("#r-tabla")).toBeVisible();
  await axe(page, "#prueba");
  await axe(page, "#tiempo");
  for (const w of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width: w, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `ancho ${w}`).toBeLessThanOrEqual(0);
  }
  await page.goto("/");
  await page.getByText("Qué abarca").click();
  await axe(page, "#nosotros");
});

test("la ventana de la portada no tapa el mensaje y se abre al bajar", async ({ page }) => {
  const margenes = () => page.evaluate(() => {
    const v = document.querySelector(".ventana"), s = document.createElement("div");
    // Se convierte clip-path en un rectángulo real para comparar con el texto
    const [a, d, b, i] = ((p) => [p[0], p[1] ?? p[0], p[2] ?? p[0], p[3] ?? p[1] ?? p[0]])(
      getComputedStyle(v).clipPath.replace(/^inset\(|\)$/g, "").split(" round ")[0].match(/calc\([^)]*\)|\S+/g));
    s.style.cssText = `position:absolute;visibility:hidden;top:${a};right:${d};bottom:${b};left:${i}`;
    v.append(s);
    const r = s.getBoundingClientRect();
    s.remove();
    return { arriba: r.top, abajo: r.bottom, izquierda: r.left, derecha: r.right, area: (r.width * r.height) / (innerWidth * innerHeight) };
  });
  await page.goto("/");
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [768, 1024], [821, 700], [844, 390], [1024, 768], [1180, 820], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(async () => {
      const v = await margenes();
      return page.locator(".mensaje h1, .mensaje .entrada, .mensaje .acciones>*").evaluateAll((es, v) => es.every((e) => {
        const g = document.createRange(); g.selectNodeContents(e);
        return [...g.getClientRects()].every((r) => r.right <= v.izquierda || r.left >= v.derecha || r.bottom <= v.arriba || r.top >= v.abajo);
      }), v);
    }, { message: `${width}x${height}` }).toBe(true);
  }
  const fija = await page.evaluate(() => CSS.supports("animation-timeline:view()") && matchMedia("(prefers-reduced-motion:no-preference)").matches);
  if (!fija) return;
  await page.evaluate(() => scrollTo({ top: innerHeight * 0.9, behavior: "instant" }));
  await expect.poll(async () => (await margenes()).area).toBeGreaterThan(0.99);
});

test("el contraste se mantiene en ambas páginas", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const z of [".cabecera", ".telon .marco", "#nosotros", ".necesidades", "#enfoque", "#contacto", ".pie"]) await axe(page, z);
  await page.goto("/gestor/");
  for (const z of ["header", "main", "footer"]) await axe(page, z);
});
