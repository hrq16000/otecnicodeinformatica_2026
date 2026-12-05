import { test, expect } from "@playwright/test";

const versions = ["lp4", "lp5", "lp6", "lp7"] as const;

test.describe("Arquivo visual da Home", () => {
  for (const width of [390, 768, 1440]) {
    test(`quatro versões independentes em ${width}px`, async ({
      page,
      baseURL,
    }, info) => {
      test.skip(
        info.project.name !== "chromium",
        "Matriz explícita em Chromium",
      );
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL!).origin
          ? route.continue()
          : route.abort(),
      );
      for (const lp of versions) {
        const response = await page.goto(
          `/${lp}?utm_source=qa-frozen-home&utm_medium=test`,
          { waitUntil: "domcontentloaded" },
        );
        expect(response?.status()).toBe(200);
        const archived = page.locator(`[data-frozen-home="${lp}"]`);
        await expect(archived).toBeVisible();
        await expect(archived.locator("h1")).toHaveCount(1);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          "content",
          "index, follow",
        );
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          new RegExp(`/${lp}$`),
        );
        await expect(
          page.locator(
            `link[rel="stylesheet"][href="/frozen-home/${lp}/styles.css"]`,
          ),
        ).toHaveCount(1);
        await expect(archived.locator("header img").first()).toBeVisible();
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width + 1);
        if (lp !== "lp5") {
          const composer = archived.locator('[data-entry-surface="home"]');
          await expect(composer).toBeVisible();
          await composer
            .getByRole("button", { name: "Não liga", exact: true })
            .click();
          await expect(
            composer.getByRole("textbox", { name: "O que está acontecendo?" }),
          ).not.toHaveValue("");
        } else {
          await expect(
            archived.getByPlaceholder(
              "Ex.: liga e desliga sozinho, Wi-Fi cai, perdi arquivos…",
            ),
          ).toBeEditable();
        }
      }
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-frozen-home]")).toHaveCount(0);
      await expect(page.locator('link[href^="/frozen-home/"]')).toHaveCount(0);
    });
  }

  for (const lp of versions) {
    test(`CTA do cabeçalho de ${lp} abre a triagem canônica sem envio`, async ({
      page,
      baseURL,
    }, info) => {
      test.skip(
        info.project.name !== "chromium",
        "Matriz explícita em Chromium",
      );
      await page.addInitScript(() =>
        localStorage.setItem("lgpd_consent_v1", "denied"),
      );
      await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL!).origin
          ? route.continue()
          : route.abort(),
      );
      await page.goto(`/${lp}?utm_source=qa-frozen-home&utm_medium=test`);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const entry = page.locator(
        `[data-frozen-home="${lp}"] header [data-cta-location="header_agendar"]`,
      );
      const originalUrl = page.url();
      await entry.click();
      const dialog = page.locator('[role="dialog"][data-triage="1"]');
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveCount(1);
      expect(page.url()).toBe(originalUrl);
    });
  }

  test("HTML servido sem JavaScript e sitemap", async ({
    browser,
    baseURL,
    request,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      baseURL,
    });
    try {
      const page = await context.newPage();
      for (const lp of versions) {
        expect((await page.goto(`/${lp}`))?.status()).toBe(200);
        await expect(
          page.locator(`[data-frozen-home="${lp}"] h1`),
        ).toBeVisible();
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          new RegExp(`/${lp}$`),
        );
      }
      const response = await request.get("/sitemap-main.xml");
      expect(response.ok()).toBeTruthy();
      const xml = await response.text();
      for (const lp of versions)
        expect(xml).toMatch(new RegExp(`/${lp}</loc>`));
    } finally {
      await context.close();
    }
  });
});
