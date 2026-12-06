import { defineConfig } from "@playwright/test";

// API-only security proof on the native runner; no browsers/SSR/backend needed.
export default defineConfig({
  testDir: "./e2e",
  testMatch: "security-data-exposure.spec.ts",
  workers: 1,
  retries: 0,
  reporter: "list",
  timeout: 300_000,
});
