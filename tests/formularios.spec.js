// Fase 6: consentimiento, edición sin pérdidas, longitudes, toques rápidos y movimiento reducido.
const { test, expect } = require("./base");
const { AxeBuilder } = require("@axe-core/playwright");

const textoWa = (href) => new URL(href).searchParams.get("text");
const CONSTANCIA = /Autorización de datos: sí, versión [A-Z]+-\d{4}-\d{2}-v\d+, \d{2}\/\d{2}\/\d{4},? \d{2}:\d{2} \(hora de Colombia\)/;
test.beforeEach(async ({ page }) => {
  await page.context().route(/wa\.me|whatsapp\.com/, (r) => r.fulfill({ contentType: "text/html", body: "ok" }));
});
async function pulsar(page, nombre) {
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: nombre }).click();
}
async function hastaRevision(page, { detalle = "", situacion = "" } = {}) {
  await page.goto("/#conversacion");
  await page.getByLabel("Organización financiera").check();
  await page.getByLabel("Cuéntelo con sus palabras").fill(detalle);
  await pulsar(page, "Continuar");
  await page.getByLabel("¿Qué está pasando hoy?").fill(situacion);
  await pulsar(page, "Continuar");
  await page.getByLabel("Número telefónico").fill("300 000 0000");
  await page.getByLabel(/Autorizo a Lion/).check();
  await pulsar(page, "Revisar solicitud");
  await expect(page.locator("#mensaje")).toBeVisible();
}

test.describe("Gestor: autorización", () => {
  const llenar = async (page) => {
    await page.goto("/gestor/");
    await page.getByLabel("Nombre").fill("Persona de Prueba");
    await page.getByLabel("Empresa o firma").fill("Empresa de Prueba");
    await page.getByLabel("Celular").fill("3000000000");
  };
  test("inicia desmarcada y rechaza la solicitud sin autorización", async ({ page }) => {
    await llenar(page);
    const casilla = page.getByLabel(/Autorizo a Lion/);
    await expect(casilla).not.toBeChecked();
    await page.getByRole("button", { name: "Solicitar demo" }).click();
    await expect(page.locator("#datos-msg")).toBeVisible();
    await expect(casilla).toBeFocused();
    await expect(casilla).toHaveAttribute("aria-invalid", "true");
    await expect(casilla).toHaveAccessibleDescription(/rectificar.*autoriza el tratamiento/s);
    await expect(page.locator("#form-done")).toBeHidden();
    await expect(page.locator("#wa-link")).toHaveAttribute("href", "#");
    await casilla.check();
    await expect(page.locator("#datos-msg")).toBeHidden();
  });
  test("incluye la constancia y la retira si se revoca", async ({ page }) => {
    await llenar(page);
    await page.getByLabel(/Autorizo a Lion/).check();
    await page.getByRole("button", { name: "Solicitar demo" }).click();
    expect(textoWa(await page.locator("#wa-link").getAttribute("href"))).toMatch(CONSTANCIA);
    await page.getByRole("button", { name: "Editar datos" }).click();
    await page.getByLabel(/Autorizo a Lion/).uncheck();
    await page.getByRole("button", { name: "Solicitar demo" }).click();
    await expect(page.locator("#form-done")).toBeHidden();
    await expect(page.locator("#datos-msg")).toBeVisible();
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
  });
  test("el bloque de autorización es accesible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await llenar(page);
    await page.getByRole("button", { name: "Solicitar demo" }).click();
    const r = await new AxeBuilder({ page }).options({ preload: false }).include("#demo-form").analyze();
    expect(r.violations.map((v) => v.id)).toEqual([]);
  });
  test("solo muestra datos sintéticos y rotulados", async ({ page }) => {
    await page.goto("/gestor/");
    const t = await page.locator("body").innerText();
    const nits = t.match(/\d{3}\.\d{3}\.\d{3}-\d/g);
    expect(new Set(nits)).toEqual(new Set(["000.000.000-0"]));
    for (const x of await page.locator(".inv b").allTextContents()) expect(x).toMatch(/^Proveedor (Uno|Dos|Tres|Cuatro|Cinco)$/);
    for (const x of await page.locator(".inv span").allTextContents()) expect(x).toMatch(/^FV-00\d/);
    expect(t).toContain("son ficticios");
    // «Demo» queda solo para pedir la reunión de demostración
    expect(t).not.toMatch(/DEMO|Demo (Uno|Dos)|Demostración/);
  });
});

test("página principal: la constancia viaja y exige autorización", async ({ page }) => {
  await hastaRevision(page);
  expect(await page.locator("#mensaje").inputValue()).toMatch(CONSTANCIA);
});

test("un texto editado no se pierde al cambiar respuestas", async ({ page }) => {
  await hastaRevision(page);
  const m = page.locator("#mensaje"), otro = page.locator("#cambiar-texto");
  await m.fill("Mi versión del mensaje");
  await pulsar(page, "Editar respuestas");
  await page.getByLabel("Número telefónico").fill("301 111 1111");
  await pulsar(page, "Revisar solicitud");
  await expect(m).toHaveValue("Mi versión del mensaje");
  await expect(page.locator("#aviso-edicion")).toBeVisible();
  await otro.click();
  await expect(m).toHaveValue(/301 111 1111/);
  expect(textoWa(await page.locator("#enviar-wa").getAttribute("href"))).toContain("301 111 1111");
  await expect(otro).toHaveText("Recuperar mi texto editado");
  await otro.click();
  await expect(m).toHaveValue("Mi versión del mensaje");
});

test("los textos largos se avisan y nunca se recortan", async ({ page }) => {
  const exacto = "á".repeat(590) + " final 🦁", largo = "ñ".repeat(700) + "FIN";
  await page.goto("/#conversacion");
  await page.getByLabel("Organización financiera").check();
  const d = page.getByLabel("Cuéntelo con sus palabras");
  await d.fill(largo);
  await expect(page.locator("#c-detalle")).toHaveText("703 de 600 caracteres");
  await pulsar(page, "Continuar");
  await expect(page.locator("#e-detalle")).toBeVisible();
  await expect(d).toHaveValue(largo);
  await hastaRevision(page, { detalle: exacto, situacion: exacto });
  const t = await page.locator("#mensaje").inputValue();
  expect(t.split("final 🦁").length).toBe(3);
  expect(textoWa(await page.locator("#enviar-wa").getAttribute("href"))).toBe(t);
  await expect(page.locator("#nota-correo")).toBeVisible();
  await page.locator("#mensaje").fill("x".repeat(2401));
  await page.locator("#enviar-wa").click();
  await expect(page.locator("#e-mensaje")).toBeVisible();
  expect(page.context().pages().length).toBe(1);
  await page.locator("#mensaje").fill("y".repeat(2400));
  await expect(page.locator("#e-mensaje")).toBeHidden();
});

test("un emoji partido no rompe el enlace", async ({ page }) => {
  await page.goto("/");
  const r = await page.evaluate(() => window.Lion.mensajes.enlaceWhatsApp(window.Lion.mensajes.limpiar("hola \ud83e fin \udd81")));
  expect(textoWa(r)).toContain("hola");
});

test("el doble toque y los toques repetidos avanzan un solo paso", async ({ page }) => {
  await page.goto("/#conversacion");
  await page.getByLabel("Organización financiera").check();
  await page.waitForTimeout(400);
  await page.locator("#siguiente").dblclick();
  await expect(page.locator("#avance-texto")).toHaveText("Paso 2 de 3");
  await page.waitForTimeout(500);
  await page.evaluate(() => { for (let i = 0; i < 8; i++) document.getElementById("siguiente").click(); });
  await expect(page.locator("#avance-texto")).toHaveText("Paso 3 de 3");
  await page.waitForTimeout(400);
  await page.evaluate(() => { for (let i = 0; i < 8; i++) document.getElementById("atras").click(); });
  await expect(page.locator("#avance-texto")).toHaveText("Paso 2 de 3");
});

test("se completa con toques en pantalla", async ({ page, hasTouch }) => {
  test.skip(!hasTouch, "Solo en perfiles táctiles");
  await page.goto("/");
  await page.locator('[data-necesidad="cumplimiento"]').tap();
  await expect(page.locator("#p2")).toBeFocused();
  await page.waitForTimeout(400);
  await page.locator("#siguiente").tap();
  await page.getByLabel("Llamada").tap();
  await page.getByLabel("Número telefónico").tap();
  await page.getByLabel("Número telefónico").fill("3000000000");
  await page.locator("#autorizo").tap();
  await expect(page.locator("#autorizo")).toBeChecked();
  await page.waitForTimeout(400);
  await page.locator("#siguiente").tap();
  await expect(page.locator("#mensaje")).toHaveValue(/por llamada: 3000000000/);
});

test("se completa con movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await hastaRevision(page);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("WhatsApp está a un toque desde la portada y nada promete precios ni recepción", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".portada [data-wa]")).toBeInViewport({ ratio: 1 });
  const t = await page.locator("body").innerText();
  expect(t).not.toMatch(/\$\s?\d|COP|descuento|oferta|hemos recibido|solicitud recibida|solicitud enviada/i);
});
