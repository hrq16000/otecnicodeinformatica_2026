import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

/**
 * Configuração oficial do Playwright do projeto (Rodada 3).
 *
 * Antes este arquivo importava `lovable-agent-playwright-config/config`, um
 * pacote que não existe no registro nem no lockfile — a suíte oficial não
 * executava em ambiente nenhum. A dependência era acidental, então foi
 * removida e substituída por uma configuração local equivalente.
 *
 * As specs leem a URL de `E2E_BASE_URL`/`SMOKE_URL` e caem em dois alvos:
 *  • http://localhost:8080 — servidor de desenvolvimento (Vite);
 *  • http://localhost:4173 — `vite preview`, servindo o build de `dist`.
 * Por isso os dois sobem juntos, reaproveitando processos já em execução.
 */
const CI = !!process.env.CI;
// CI owns the built SSR preview; never start Vite or a second Wrangler
// instance when the workflow has explicitly supplied that target.
const managedServer = process.env.E2E_MANAGED_SERVER === "1";
if (managedServer && !process.env.E2E_BASE_URL) {
  throw new Error("E2E_MANAGED_SERVER exige E2E_BASE_URL explícita.");
}

// O alvo de preview (4173) só existe quando há build em `dist/`. Subir esse
// servidor sem build faz TODA a suíte falhar por timeout de webServer — falso
// vermelho de infraestrutura. Ele passa a ser opt-in explícito: quando o build
// existe (ou E2E_PREVIEW=1), entra na lista; caso contrário, apenas o dev.
const temBuild = existsSync(resolve(process.cwd(), "dist/server/server.js"));
const usarPreview = process.env.E2E_PREVIEW === "1" || temBuild;

const webServer = [
  {
    command: "npm run dev",
    url: "http://localhost:8080",
    reuseExistingServer: true,
    timeout: 120_000,
  },
];

if (usarPreview) {
  webServer.push({
    command: "npm run preview -- --port 4173",
    url: "http://localhost:4173",
    reuseExistingServer: true,
    timeout: 120_000,
  });
}

export default defineConfig({
  testDir: "e2e",
  // Vitest cuida de src/**; aqui só entram specs E2E.
  testMatch: /.*\.spec\.ts$/,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 2 : 0,
  // Retry keeps diagnostic traces, but a pass after a failure is not green.
  failOnFlakyTests: CI,
  // Workers limitados: com paralelismo livre o Chromium é morto pelo limite de
  // memória do ambiente e a suíte falha em massa por 'browser has been closed'.
  workers: 2,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:8080",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "off",

  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: managedServer ? undefined : webServer,
});

