import { test, expect } from "@playwright/test";

const widths = [390, 768, 1440];
const routes = ["/", "/servicos", "/empresas", "/blog", "/guia-tecnico-informatica", "/solucoes", "/contato", "/atendimento-remoto"];

test.describe("Fila zero F3 — experiência ativa", () => {
  test.beforeEach(async ({ page, baseURL }) => {
    await page.route("**/*", (route) =>
      new URL(route.request().url()).origin === new URL(baseURL!).origin
        ? route.continue() : route.abort(),
    );
  });

  for (const width of widths) {
    test(`conteúdo e navegação em ${width}px`, async ({ page }, info) => {
      test.skip(info.project.name !== "chromium", "Matriz explícita em Chromium");
      test.setTimeout(90_000);
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });

      for (const path of routes) {
        const response = await page.goto(`${path}?utm_source=qa&utm_medium=e2e&utm_campaign=fila_zero_f3_r2`, { waitUntil: "domcontentloaded" });
        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
        await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
        await expect(page.getByTestId("site-header").locator("img").first()).toBeVisible();
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width + 1);
        await expect(page.locator(".anim-ready:not(.anim-visible)")).toHaveCount(0);
      }
    });
  }

  test("menu interno mobile conserva a navegação por Tab e devolve foco com Escape", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium", "Matriz explícita em Chromium");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/servicos", { waitUntil: "load" });
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const toggle = page.getByRole("button", { name: "Abrir menu", exact: true });
    await toggle.focus();
    await toggle.press("Enter");
    const menu = page.getByRole("navigation", { name: "Menu de navegação", exact: true });
    await expect(menu).toBeVisible();
    const first = menu.getByRole("link", { name: "Guias", exact: true }).first();
    await expect(first).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Problemas", exact: true }).first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toHaveCount(0);
    await expect(toggle).toBeFocused();
  });

  test("menu desktop mantém painel focado após a saída do ponteiro", async ({ page }, info) => {
    test.skip(info.project.name !== "chromium", "Matriz explícita em Chromium");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const nav = page.getByTestId("site-header").getByRole("navigation", { name: "Navegação principal", exact: true });
    const trigger = nav.locator('button[aria-expanded]').first();
    await trigger.click();
    const panel = nav.getByRole("region");
    await expect(panel).toBeVisible();
    await expect(page.getByTestId("whatsapp-float")).toBeHidden();
    const link = panel.getByRole("link").first();
    await link.focus();
    await page.mouse.move(1439, 899);
    // The disclosure must outlive its 140 ms pointer-leave timer.
    await page.evaluate(() => new Promise<void>((resolve) => window.setTimeout(resolve, 200)));
    await expect(panel).toBeVisible();
    await expect(link).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("SSR sem JavaScript conserva a entrada e a imagem principal", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
    try {
      await context.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL!).origin
          ? route.continue() : route.abort(),
      );
      const page = await context.newPage();
      expect((await page.goto("/"))?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      await expect(page.locator("[data-hero-photo-rotation] img")).toHaveCount(1);
      await expect(page.locator("[data-hero-photo-rotation] img")).toHaveAttribute("fetchpriority", "high");
      await expect(page.locator("[data-entry-surface=home]")).toBeVisible();
    } finally {
      await context.close();
    }
  });
});
