import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "testes",
  fullyParallel: true,
  use: { baseURL: "http://localhost:8000" },
  projects: [
    { name: "celular", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "computador", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: "python3 -m http.server 8000", port: 8000, reuseExistingServer: true },
});
