const { defineConfig, devices } = require("@playwright/test");
module.exports = defineConfig({
  testDir: ".",
  timeout: 30000,
  retries: process.env.CI ? 1 : 0, // un reintento; si pasa al segundo, el reporte la marca como "flaky". Ver docs/PRUEBAS.md
  reporter: [["list"]],
  use: { baseURL: "http://localhost:4173", locale: "es-CO", timezoneId: "America/Bogota" },
  webServer: { command: "npm run servir", url: "http://localhost:4173", reuseExistingServer: true },
  projects: [
    { name: "escritorio-chrome", use: { ...devices["Desktop Chrome"] } },
    { name: "escritorio-firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "android-chrome", use: { ...devices["Pixel 7"] } },
    { name: "iphone-safari", use: { ...devices["iPhone 14"] } },
    { name: "tablet-safari", use: { ...devices["iPad Mini"] } }
  ]
});
