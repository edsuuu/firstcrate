import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "@playwright/test";

// No macOS o Firefox não abre se não puder criar a pasta dele em ~/Library: aqui ele usa esta.
const firefoxHome = fileURLToPath(new URL(".firefox", import.meta.url));
mkdirSync(firefoxHome, { recursive: true });

export default defineConfig({
  testMatch: "pagina.spec.mjs",
  outputDir: "resultados",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  timeout: 60_000,
  reporter: "list",
  use: { locale: "pt-BR" },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox", launchOptions: { env: { ...process.env, CFFIXED_USER_HOME: firefoxHome } } } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
