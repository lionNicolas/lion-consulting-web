// Regla de los tres clics: desde la portada, todo destino importante está a tres clics o menos.
// Abrir el menú del celular cuenta como un clic. Desplazarse no cuenta.
const { test, expect } = require("./base");

const MAXIMO = 3;
const DESTINOS = {
  "Nosotros": (u) => u.hash === "#nosotros",
  "Transformación digital (en Nuestro enfoque)": (u) => u.hash === "#enfoque" || u.hash === "#digital",
  "Necesidades": (u) => u.hash === "#necesidades",
  "Nuestro enfoque": (u) => u.hash === "#enfoque",
  "Contacto": (u) => u.hash === "#contacto",
  "Conversación guiada": (u) => u.hash === "#conversacion",
  "WhatsApp": (u) => u.hostname === "wa.me",
  "Correo": (u) => u.protocol === "mailto:",
  "Llamar a Ivonny Patiño": (u) => u.href === "tel:+573208531175",
  "Llamar a Edilberto León": (u) => u.href === "tel:+573124826781",
  "Gestor de Facturas": (u) => /\/gestor\/(index\.html)?$/.test(u.pathname) && !u.hash,
  "Demo del Gestor": (u) => /\/gestor\//.test(u.pathname) && u.hash === "#demo"
};
const pagina = (u) => u.origin + u.pathname.replace(/index\.html$/, "");

// Enlaces que el visitante puede tocar, y los que exigen abrir antes el menú del celular
async function enlaces(page) {
  return page.evaluate(() => {
    const visible = (e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
    const menu = document.getElementById("menu-movil"), abrir = document.getElementById("abrir-menu");
    const directos = [], enMenu = [];
    for (const a of document.querySelectorAll("a[href]")) {
      if (a.getAttribute("href") === "#") continue;
      if (menu && menu.contains(a)) { if (abrir && visible(abrir)) enMenu.push(a.href); }
      else if (visible(a)) directos.push(a.href);
    }
    return { directos, enMenu };
  });
}

test("cada destino importante está a tres clics o menos", async ({ page }, info) => {
  const clics = {};            // destino -> menor número de clics
  const visitadas = new Map(); // página -> clics para llegar
  const cola = [[new URL("/", info.project.use.baseURL || "http://localhost:4173").href, 0]];
  while (cola.length) {
    const [url, base] = cola.shift();
    const clave = pagina(new URL(url));
    if (visitadas.has(clave) && visitadas.get(clave) <= base) continue;
    visitadas.set(clave, base);
    await page.goto(url);
    const { directos, enMenu } = await enlaces(page);
    // Lo que ya está en la página se alcanza bajando, sin clics
    if (base === 0) for (const [nombre, es] of Object.entries(DESTINOS)) {
      const id = ["nosotros", "digital", "necesidades", "enfoque", "contacto", "conversacion"].find((x) => es(new URL("#" + x, url)));
      if (id && await page.locator("#" + id).count()) clics[nombre] = 0;
    }
    for (const [lista, extra] of [[directos, 1], [enMenu, 2]]) {
      for (const href of lista) {
        const u = new URL(href), costo = base + extra;
        for (const [nombre, es] of Object.entries(DESTINOS)) if (es(u) && !(clics[nombre] <= costo)) clics[nombre] = costo;
        if (u.origin === new URL(url).origin && pagina(u) !== clave && costo < MAXIMO) cola.push([u.href.split("#")[0], costo]);
      }
    }
  }
  console.log(`CLICS ${info.project.name}: ` + Object.entries(DESTINOS).map(([n]) => `${n}=${clics[n] ?? "∞"}`).join(", "));
  for (const nombre of Object.keys(DESTINOS)) expect(clics[nombre], nombre).toBeLessThanOrEqual(MAXIMO);
  // Desde el Gestor se vuelve a la página principal en un clic
  await page.goto("/gestor/");
  expect((await enlaces(page)).directos.some((h) => /\/(index\.html)?(#.*)?$/.test(new URL(h).pathname) && !/gestor/.test(h))).toBe(true);
});

test("la sección de transformación digital explica y lleva al Gestor", async ({ page }) => {
  await page.goto("/#digital");
  const s = page.locator("#digital");
  await expect(s.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(s.locator("h3")).toHaveCount(3);
  await s.getByRole("link", { name: "Conozca el Gestor de Facturas" }).click();
  await expect(page).toHaveURL(/\/gestor\//);
});

test("la frase del Gestor en «¿Qué necesita hoy su empresa?» lleva a su página", async ({ page }) => {
  await page.goto("/");
  await page.locator(".frases").getByRole("link", { name: /facturas de mis proveedores/ }).click();
  await expect(page).toHaveURL(/\/gestor\//);
});

test("desde el Gestor se vuelve al inicio con un enlace visible", async ({ page }) => {
  await page.goto("/gestor/");
  const inicio = page.locator(".top").getByRole("link", { name: "Inicio", exact: true });
  await expect(inicio).toBeInViewport({ ratio: 1 });
  await inicio.click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Su empresa merece un aliado estratégico.");
});
