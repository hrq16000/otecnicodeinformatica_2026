import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";

const policy = JSON.parse(readFileSync(new URL("../src/lib/localIndexPolicy.json", import.meta.url), "utf8")) as {
  entities: Array<{ path: string; family: string; indexability: string }>;
};
import { SITE_URL } from "./site-env";

const paths = policy.entities
  .filter((entry) => entry.family === "SERVICO_CIDADE" && entry.indexability === "index")
  .map((entry) => entry.path);

test.describe("R12 — SSR comercial sem JavaScript", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

  test("inventário não perde as 69 rotas", () => {
    expect(paths).toHaveLength(69);
    expect(new Set(paths).size).toBe(69);
  });

  for (const width of [390, 768, 1440]) {
    for (const path of ["/empresa-de-ti-curitiba", ...paths]) {
      test(`${width}px ${path}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(path, { waitUntil: "load" });
        expect(response?.status()).toBe(200);
        expect(response?.request().redirectedFrom()).toBeNull();
        expect(new URL(page.url()).pathname).toBe(path);
        const heading = page.locator("main h1");
        await expect(heading).toHaveCount(1);
        await expect(heading).toBeVisible();
        const box = await heading.boundingBox();
        expect(box?.width ?? 0).toBeGreaterThan(0);
        expect(box?.height ?? 0).toBeGreaterThan(0);
        expect(await page.locator("main").innerText()).not.toMatch(/^\s*$/);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + path);
        const robots = await page.locator('meta[name="robots"]').getAttribute("content");
        expect(robots ?? "").not.toMatch(/noindex/i);
        expect(response?.headers()["x-robots-tag"] ?? "").not.toMatch(/noindex/i);
      });
    }
  }

  for (const path of [
    "/servicos/servico-inexistente-xyz/curitiba",
    "/servicos/conserto-pc/cidade-inexistente-xyz",
  ]) {
    test(`404 real ${path}`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    });
  }
});
