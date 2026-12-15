const { test, expect } = require("@playwright/test");
const { AxeBuilder } = require("@axe-core/playwright");
const fs = require("fs");
const path = require("path");
const raiz = path.join(__dirname, "..");

let errores;
test.beforeEach(async ({ page }, info) => {
  errores = [];
  page.on("pageerror", (e) => errores.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && !/downloadable font/.test(m.text())) errores.push(m.text()); });
  // El desplazamiento suave mueve el blanco mientras Playwright hace clic. Solo la prueba del menú lo conserva
  if (!info.title.startsWith("el menú")) await page.addInitScript(() => addEventListener("DOMContentLoaded", () => { document.documentElement.style.scrollBehavior = "auto"; }));
  // Nunca se abre WhatsApp de verdad durante las pruebas
  await page.context().route(/wa\.me|whatsapp\.com/, (r) => r.fulfill({ contentType: "text/html", body: "ok" }));
});
test.afterEach(() => { expect(errores).toEqual([]); });

const textoWa = (href) => new URL(href).searchParams.get("text");
async function hastaPaso3(page) {
  await page.goto("/#conversacion");
  await page.getByLabel("Organización financiera").check();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("heading", { name: "¿Cómo podemos contactarlo?" })).toBeFocused();
}
async function completar(page, nombre = "Ana Muñoz") {
  await hastaPaso3(page);
  await page.getByLabel("Su nombre").fill(nombre);
  await page.getByLabel("Número telefónico").fill("300 123 4567");
  await page.getByLabel(/Autorizo a Lion/).check();
}

test("abre, muestra el mensaje principal y no desborda", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Lion Consulting/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Su empresa merece un aliado estratégico.");
  await expect(page.locator(".portada .boton-oro")).toBeInViewport({ ratio: 1 });
  for (const w of [320, 375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width: w, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `ancho ${w}`).toBeLessThanOrEqual(0);
  }
});

test("el menú lleva a cada sección", async ({ page }) => {
  await page.goto("/");
  for (const id of ["nosotros", "enfoque", "contacto", "inicio"]) {
    const abrir = page.getByRole("button", { name: "Abrir menú" });
    if (await abrir.isVisible()) {
      await abrir.click();
      await page.locator(`#menu-movil nav a[href="#${id}"]`).click();
      await expect(page.locator("#menu-movil")).toBeHidden();
    } else await page.locator(`.menu a[href="#${id}"]`).click();
    await expect(page.locator("#" + id)).toBeInViewport();
    await expect(page).toHaveURL(new RegExp("#" + id));
  }
});

test("el menú móvil se cierra con Escape y devuelve el foco", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  const abrir = page.getByRole("button", { name: "Abrir menú" });
  await abrir.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#menu-movil")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu-movil")).toBeHidden();
  await expect(abrir).toBeFocused();
});

test("los contactos directos salen de la configuración", async ({ page }) => {
  await page.goto("/");
  const cfg = await page.evaluate(() => window.Lion.config);
  const wa = await page.locator(".canales [data-wa]").getAttribute("href");
  expect(wa.startsWith("https://wa.me/" + cfg.whatsapp + "?text=")).toBe(true);
  expect(textoWa(wa)).toBe(cfg.mensajes.general);
  const html = fs.readFileSync(path.join(raiz, "index.html"), "utf8");
  for (const x of [wa, "mailto:" + cfg.correo, ...cfg.telefonos.map((t) => "tel:" + t.numero)]) expect(html).toContain(`href="${x}"`);
  await expect(page.locator("[data-correo]")).toHaveAttribute("href", "mailto:" + cfg.correo);
  for (const [i, t] of cfg.telefonos.entries()) await expect(page.locator(`[data-tel="${i}"]`)).toHaveAttribute("href", "tel:" + t.numero);
});

test("cada necesidad abre la conversación con su contexto", async ({ page }) => {
  await page.goto("/");
  const total = await page.locator("[data-necesidad]").count();
  expect(total).toBe(6);
  for (let i = 0; i < total; i++) {
    const a = page.locator("[data-necesidad]").nth(i);
    const id = await a.getAttribute("data-necesidad");
    await a.click();
    await expect(page.locator(`input[value="${id}"]`)).toBeChecked();
    await expect(page.locator(`[data-paso="${id === "otra" ? 1 : 2}"]`)).toBeVisible();
  }
});

test("valida campos vacíos, teléfono y correo", async ({ page }) => {
  await page.goto("/#conversacion");
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.locator("#e-necesidad")).toBeVisible();
  await hastaPaso3(page);
  const revisar = page.getByRole("button", { name: "Revisar solicitud" });
  await revisar.click();
  for (const id of ["nombre", "telefono", "autorizo"]) await expect(page.locator("#e-" + id)).toBeVisible();
  await expect(page.getByLabel("Su nombre")).toBeFocused();
  await page.getByLabel("Su nombre").fill("   ");
  await page.getByLabel("Número telefónico").fill("12345");
  await revisar.click();
  await expect(page.locator("#e-nombre")).toBeVisible();
  await expect(page.locator("#e-telefono")).toBeVisible();
  await page.getByLabel("Correo", { exact: true }).check();
  await page.getByLabel("Correo electrónico").fill("ana@empresa");
  await revisar.click();
  await expect(page.locator("#e-correo")).toBeVisible();
  await expect(page.locator('[data-paso="4"]')).toBeHidden();
});

test("arma el mensaje con caracteres especiales y no afirma recepción", async ({ page }) => {
  const nombre = `Ñandú & "O'Neil" <b>50%</b> #1 🦁`;
  await completar(page, nombre);
  await page.getByRole("button", { name: "Revisar solicitud" }).click();
  const texto = await page.locator("#mensaje").inputValue();
  expect(texto).toContain(nombre);
  expect(texto).toContain("Organización financiera");
  expect(textoWa(await page.locator("#enviar-wa").getAttribute("href"))).toBe(texto);
  expect(decodeURIComponent((await page.locator("#enviar-correo").getAttribute("href")).split("&body=")[1]).replace(/\r\n/g, "\n")).toBe(texto);
  await expect(page.locator("#estado")).toBeEmpty();
  const [nueva] = await Promise.all([page.context().waitForEvent("page"), page.locator("#enviar-wa").click()]);
  await nueva.close();
  await expect(page.locator("#estado li")).toHaveText(["Solicitud preparada", "WhatsApp abierto", "Mensaje pendiente de envío por usted"]);
  await expect(page.locator("#estado")).not.toContainText(/recibida|recibimos/);
});

test("permite volver sin perder respuestas y editar el mensaje", async ({ page }) => {
  await completar(page);
  await page.getByRole("button", { name: "Volver" }).click();
  await page.getByLabel("Nombre de la empresa").fill("Café Andino");
  await page.getByRole("button", { name: "Volver" }).click();
  await expect(page.getByLabel("Organización financiera")).toBeChecked();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByLabel("Su nombre")).toHaveValue("Ana Muñoz");
  await page.getByRole("button", { name: "Revisar solicitud" }).click();
  const m = page.locator("#mensaje");
  await expect(m).toHaveValue(/Café Andino/);
  await m.fill("Mi propio texto");
  expect(textoWa(await page.locator("#enviar-wa").getAttribute("href"))).toBe("Mi propio texto");
  await page.getByRole("button", { name: "Editar respuestas" }).click();
  await page.getByRole("button", { name: "Revisar solicitud" }).click();
  await expect(m).toHaveValue("Mi propio texto");
  await m.fill("");
  await page.locator("#enviar-wa").click();
  await expect(page.locator("#e-mensaje")).toBeVisible();
});

test("la reunión se solicita como preferencia, sin confirmarla", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Solicite una reunión" }).click();
  await completar(page);
  if (!(await page.getByLabel("Quiero solicitar una reunión").isChecked())) await page.getByLabel("Quiero solicitar una reunión").check();
  await page.getByLabel("Presencial").check();
  await page.getByLabel("Fecha preferida").fill("2020-01-15");
  await page.getByRole("button", { name: "Revisar solicitud" }).click();
  await expect(page.locator("#e-fecha")).toBeVisible();
  await page.getByLabel("Fecha preferida").fill("2099-01-15");
  await page.getByLabel("Franja horaria").selectOption("en la mañana");
  await page.getByRole("button", { name: "Revisar solicitud" }).click();
  await expect(page.locator("#mensaje")).toHaveValue(/reunión presencial, de preferencia el .*15 de enero de 2099, en la mañana/);
});

test("la analítica no recibe datos personales ni se guarda nada en el navegador", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { window.__ev = []; window.Lion.analitica.conectar((n, d) => window.__ev.push([n, d])); });
  await page.evaluate(() => window.Lion.analitica.registrar("x", { origen: "ana@empresa.com", nombre: "Ana" }));
  await page.locator('[data-necesidad="procesos"]').click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("Su nombre").fill("Ana Muñoz");
  await page.getByLabel("Número telefónico").fill("3001234567");
  await page.getByLabel(/Autorizo a Lion/).check();
  await page.getByRole("button", { name: "Revisar solicitud" }).click();
  const ev = await page.evaluate(() => window.__ev);
  const nombres = ev.map((e) => e[0]);
  for (const n of ["pagina_vista", "formulario_inicio", "necesidad_elegida", "formulario_avance", "formulario_completo"]) expect(nombres).toContain(n);
  expect(JSON.stringify(ev)).not.toMatch(/Ana|300123|@/);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});

test("se recorre con teclado", async ({ page, browserName, isMobile }) => {
  test.skip(isMobile || browserName === "webkit", "Safari no enfoca enlaces con Tab por defecto");
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".salto")).toBeFocused();
  await expect(page.locator(".salto")).toBeInViewport();
  await page.locator('input[value="organizacion"]').focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("Enter");
  await expect(page.locator("#p2")).toBeFocused();
});

test("accesibilidad automática (axe) en cada estado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const revisar = async () => {
    const r = await new AxeBuilder({ page }).options({ preload: false }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
    expect(r.violations.map((v) => v.id + ": " + v.nodes.map((n) => n.target).join(" | "))).toEqual([]);
  };
  await revisar();
  await hastaPaso3(page);
  await page.getByLabel("Quiero solicitar una reunión").check();
  await page.getByRole("button", { name: "Revisar solicitud" }).click();
  await revisar();
});

test("respeta movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  await expect(page.locator("html")).not.toHaveClass(/anima/);
  await expect(page.locator(".frases a").last()).toHaveCSS("opacity", "1");
});

test("sin enlaces rotos y con recursos presentes", async ({ page, request }) => {
  await page.goto("/");
  const refs = await page.evaluate(() => [...document.querySelectorAll("[href],[src]")].map((e) => e.getAttribute("href") || e.getAttribute("src")));
  for (const r of new Set(refs)) {
    if (/^(https?:|mailto:|tel:)/.test(r) || r === "#") continue;
    if (r[0] === "#") expect(await page.locator(`[id="${r.slice(1)}"]`).count(), r).toBe(1);
    else expect((await request.get("/" + r)).status(), r).toBe(200);
  }
  for (const r of ["robots.txt", "sitemap.xml", "assets/brand/compartir.png", "assets/brand/icono-512.png"]) expect((await request.get("/" + r)).status()).toBe(200);
  JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
});

test("los enlaces antiguos siguen llevando a algún lugar útil", async ({ page }) => {
  await page.goto("/#servicios");
  await expect(page.locator("#necesidades")).toBeInViewport();
});

test("gestor: formulario, validación y mensaje siguen funcionando", async ({ page }) => {
  await page.goto("/gestor/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("contabilizadas solas");
  await page.getByRole("button", { name: "Solicitar demo" }).click();
  await expect(page.getByText("Escribe tu nombre.")).toBeVisible();
  await page.getByLabel("Nombre").fill("Ana");
  await page.getByLabel("Empresa o firma").fill("Café & Té");
  await page.getByLabel("Celular").fill("3001234567");
  await page.getByRole("button", { name: "Solicitar demo" }).click();
  const href = await page.locator("#wa-link").getAttribute("href");
  expect(href).toContain("https://wa.me/573208531175?text=");
  expect(textoWa(href)).toContain("Café & Té");
  await page.goto("/");
  await page.locator(".pie").getByRole("link", { name: "Gestor de Facturas" }).click();
  await expect(page).toHaveURL(/gestor\//);
  await page.getByRole("link", { name: "Ir al sitio de Lion Consulting" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("aliado");
});

test("dominio y secretos", async () => {
  expect(fs.readFileSync(path.join(raiz, "CNAME"), "utf8").trim()).toBe("lionconsulting.com.co");
  expect(fs.existsSync(path.join(raiz, ".nojekyll"))).toBe(true);
  const ver = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) =>
    [".git", "node_modules", "test-results", "capturas"].includes(f.name) ? [] : f.isDirectory() ? ver(path.join(d, f.name)) : [path.join(d, f.name)]);
  const patron = new RegExp(["AIza[\\w-]{30}", "sk-[\\w-]{20}", "gh[pousr]_\\w{30}", "AKIA[A-Z0-9]{16}", "-----BEGIN [A-Z ]*PRIVATE"].join("|"));
  for (const f of ver(raiz).filter((x) => /\.(html|js|css|json|md|yml|ps1|pl|txt|xml)$/.test(x))) expect(patron.test(fs.readFileSync(f, "utf8")), f).toBe(false);
});

test.describe("sin JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("el contenido y los contactos siguen disponibles", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".frases a").last()).toBeVisible();
    await expect(page.locator(".canales [data-wa]")).toHaveAttribute("href", /wa\.me\/573208531175\?text=Hola/);
    await expect(page.locator("#formulario")).toBeHidden();
    await expect(page.locator("#conversacion noscript p")).toBeVisible();
  });
});
