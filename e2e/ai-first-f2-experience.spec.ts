import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const QA = "?utm_source=qa-ai-first-f2&utm_medium=test";

test.describe("F2 — entrada conversacional e recuperação", () => {
  for (const width of [390, 768, 1440]) {
    test(`Home e 404: ${width}px, teclado, contraste, hidratação e reduced motion`, async ({ page, baseURL }, testInfo) => {
      test.skip(testInfo.project.name !== "chromium", "Matriz explícita de viewports executada em Chromium.");
      await page.setViewportSize({ width, height: width === 390 ? 844 : 980 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const origin = new URL(baseURL!).origin;
      await page.route("**/*", route => {
        const url = new URL(route.request().url());
        return url.origin === origin ? route.continue() : route.abort();
      });
      const errors: string[] = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", message => {
        if (message.type() === "error" && /hydrat|did not match|server rendered/i.test(message.text())) {
          errors.push(message.text());
        }
      });
      for (const [path, surface] of [["/", "home"], ["/__qa-f2-not-found__", "error"]] as const) {
        const response = await page.goto(path + QA, { waitUntil: "domcontentloaded" });
        expect(response?.status()).toBe(surface === "home" ? 200 : 404);
        await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
        const composer = page.locator(`section[data-entry-surface="${surface}"]`);
        await expect(composer).toHaveCount(1);
        await expect(composer).toBeVisible();
        if (surface === "error") {
          const brand = page.getByRole("link", { name: /O Técnico de Informática — início/i });
          await expect(brand.locator("img")).toBeVisible();
          await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
        }
        const text = composer.getByRole("textbox", { name: "O que está acontecendo?" });
        await expect(text).toBeEnabled();
        const suggestion = composer.getByRole("button", { name: surface === "home" ? "Não liga" : "Notebook não liga", exact: true });
        await suggestion.focus();
        await page.keyboard.press("Enter");
        await expect(text).toBeFocused();
        await expect(text).not.toHaveValue("");
        if (surface === "home") {
          await expect(composer.getByRole("button", { name: "Analisar", exact: true })).toBeEnabled();
        } else {
          await page.keyboard.press("Tab");
          await expect(composer.getByRole("button", { name: "Analisar e preparar atendimento" })).toBeFocused();
        }
        expect(await composer.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
        expect(await composer.locator("button").first().evaluate(el => Math.max(...getComputedStyle(el).transitionDuration.split(",").map(duration => parseFloat(duration) * (duration.trim().endsWith("ms") ? 0.001 : 1))))).toBeLessThanOrEqual(0.001);
        const accessibility = await new AxeBuilder({ page }).include(".oti-entry")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(accessibility.violations).toEqual([]);
        await testInfo.attach(`${surface}-${width}.png`, { body: await page.screenshot({ animations: "disabled" }), contentType: "image/png" });
      }
      expect(errors).toEqual([]);
    });
  }

  test("fallback de recuperação sem JavaScript continua independente", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    try {
      const page = await context.newPage();
      await page.goto(new URL("/__qa-f2-not-found__" + QA, baseURL).href);
      const entry = page.locator('section[data-entry-surface="error"]');
      await expect(entry).toBeVisible();
      await expect(entry.getByRole("textbox", { name: "O que está acontecendo?" })).toBeDisabled();
      await expect(entry.getByRole("link", { name: "Continuar pelo canal oficial" })).toHaveAttribute("href", "/contato");
      await expect(page.getByRole("link", { name: /Voltar para a Base/ })).toHaveAttribute("href", "/");
    } finally { await context.close(); }
  });
});
