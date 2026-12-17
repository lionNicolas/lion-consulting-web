const { defineConfig, devices } = require("@playwright/test");
module.exports = defineConfig({
  testDir: ".",
  timeout: 45000,
  retries: 0, // una falla esporádica debe verse. La evidencia queda en test-results/
  reporter: [["list"]],
  use: {
    baseURL: process.env.URL_PRUEBA || "http://localhost:4173",
    locale: "es-CO",
    timezoneId: "America/Bogota",
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  },
  // Se prueba la carpeta que se publicaría, no el repositorio completo
  webServer: { command: "npm run servir", url: "http://localhost:4173", reuseExistingServer: true },
  projects: [
    { name: "escritorio-chrome", use: { ...devices["Desktop Chrome"] } },
    { name: "escritorio-firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "android-chrome", use: { ...devices["Pixel 7"] } },
    { name: "iphone-safari", use: { ...devices["iPhone 14"] } },
    { name: "tablet-safari", use: { ...devices["iPad Mini"] } }
  ]
});
