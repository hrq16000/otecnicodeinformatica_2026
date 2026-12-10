import { expect, test, type Page } from "@playwright/test";
import { DEDICATED_PROBLEM_OWNERS } from "../config/dedicated-problem-metadata.mjs";
import { SITE_URL } from "./site-env";

async function checkMeta(page: Page, owner: (typeof DEDICATED_PROBLEM_OWNERS)[number]) {
  await expect(page).toHaveTitle(owner.title);
  await expect(page.locator("head title")).toHaveCount(1);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", owner.description);
  await expect(page.locator("main h1")).toHaveCount(1);
  await expect(page.locator("main h1")).toBeVisible();
  await expect(page.locator("main h1")).toHaveText(owner.h1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + "/problemas/" + owner.slug);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index,\s*follow(?:,|$)/i);
}

test.describe("R16 composition: affected owner SSR", () => {
  test.use({javaScriptEnabled: false});
  for (const owner of DEDICATED_PROBLEM_OWNERS) {
    for (const width of [390, 768, 1440]) {
      test(owner.slug + " cold " + width, async ({page}) => {
        await page.setViewportSize({width, height: 900});
        const response = await page.goto("/problemas/" + owner.slug);
        expect(response?.status()).toBe(200);
        expect(response?.request().redirectedFrom()).toBeNull();
        expect(response?.headers()["x-robots-tag"] ?? "").not.toMatch(/noindex/i);
        await checkMeta(page, owner);
      });
    }
  }
  for (const [equipment, destination] of [["notebook","computador-nao-da-imagem"],["desktop","computador-nao-da-imagem"],["impressora","impressora-nao-imprime"],["roteador","wifi-instavel"]]) {
    test(equipment + " SSR editorial link", async ({page}) => {
      expect((await page.goto("/equipamentos/" + equipment))?.status()).toBe(200);
      await expect(page.locator("main h1")).toBeVisible();
      const links = page.locator('main a[href="/problemas/' + destination + '"]');
      if (equipment === "roteador") {
        // The 4E diagnostic paragraph and the related-content card serve
        // different reading contexts. Require both, without hiding duplicates.
        await expect(links).toHaveCount(2);
        const inline = page
          .locator('main [data-bloco-4e="/equipamentos/roteador"] p')
          .getByRole("link", { name: "quedas recorrentes de conexão", exact: true });
        await expect(inline).toHaveCount(1);
        await expect(inline).toHaveAttribute("href", "/problemas/wifi-instavel");
        await expect(inline).toBeVisible();
        const card = page
          .locator('main section[aria-labelledby="relacionados"]')
          .getByRole("link", { name: /^Wi-Fi caindo ou lento/ });
        await expect(card).toHaveCount(1);
        await expect(card).toHaveAttribute("href", "/problemas/wifi-instavel");
        await expect(card).toBeVisible();
      } else if (equipment === "notebook") {
        await expect(links).toHaveCount(2);
        const inline = page
          .locator('main section[aria-labelledby="decisao-upgrade-notebook"] p')
          .getByRole("link", { name: "computador ligado sem imagem", exact: true });
        await expect(inline).toHaveCount(1);
        await expect(inline).toHaveAttribute("href", "/problemas/computador-nao-da-imagem");
        await expect(inline).toBeVisible();
        const card = page
          .locator('main section[aria-labelledby="relacionados"]')
          .getByRole("link", { name: /^Notebook liga, mas não aparece imagem/ });
        await expect(card).toHaveCount(1);
        await expect(card).toHaveAttribute("href", "/problemas/computador-nao-da-imagem");
        await expect(card).toBeVisible();
      } else {
        await expect(links).toHaveCount(1);
        await expect(links).toBeVisible();
      }
      await expect(page.locator("head title")).toHaveCount(1);
      await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + "/equipamentos/" + equipment);
    });
  }
});
for (const owner of DEDICATED_PROBLEM_OWNERS) {
  test(owner.slug + " hydrated metadata", async ({page,context,baseURL}) => {
    const origin = new URL(baseURL!).origin;
    await context.route("**/*", route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
    expect((await page.goto("/problemas/" + owner.slug + "?utm_source=qa&utm_medium=e2e"))?.status()).toBe(200);
    await page.waitForFunction(() => document.documentElement.dataset.hydrated === "1");
    await checkMeta(page, owner);
  });
}
