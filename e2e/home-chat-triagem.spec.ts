import { expect, test } from "@playwright/test";

const qa = "/?utm_source=qa-fila-zero&utm_medium=test";
const relato =
  "Meu notebook liga normalmente. Preciso instalar um programa há poucos dias. " +
  "É para mim em casa. Estou em Curitiba, PR. Preciso esta semana.";

test.describe("Fila Zero: continuidade da entrada Home", () => {
  for (const width of [390, 768, 1440]) {
    test(`relato completo, teclado e modal único em ${width}px`, async ({ page, context }) => {
      // Never send a real lead, analytics event or WhatsApp request.
      await context.route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, (route) => route.abort());
      await page.addInitScript(() => {
        const target = window as Window & { __qaWhatsApp?: string[] };
        target.__qaWhatsApp = [];
        window.open = ((url?: string | URL) => {
          target.__qaWhatsApp!.push(String(url));
          return null;
        }) as typeof window.open;
      });
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(qa);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible().catch(() => false)) await reject.click();
      const input = page.getByRole("textbox", { name: "O que está acontecendo?" });
      await input.fill(relato);
      const analyze = page.getByRole("button", { name: "Analisar" });
      await analyze.focus();
      await page.keyboard.press("Enter");
      const funnel = page.locator('[role="dialog"][data-triage="1"]');
      await expect(funnel).toBeVisible();
      await expect(funnel).toHaveCount(1);
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      await expect(funnel.getByPlaceholder("Como podemos te chamar?")).toBeVisible();
      await expect.poll(() => page.evaluate(() =>
        document.activeElement?.closest('[data-triage="1"]') !== null,
      )).toBe(true);
      await funnel.getByPlaceholder("Como podemos te chamar?").fill("Cliente QA");
      await expect(funnel.getByText(/Qual o equipamento/i)).toHaveCount(0);
      await funnel.getByRole("button", { name: "Continuar" }).click();
      await expect(funnel.getByText(/ciência e aceite/i).first()).toBeVisible();
      for (const checkbox of await funnel.getByRole("checkbox").all()) await checkbox.click();
      await funnel.getByRole("button", { name: "Continuar" }).click();
      await expect(funnel.getByText(/Triagem completa/i)).toBeVisible();
      expect(await page.evaluate(() => (window as Window & { __qaWhatsApp?: string[] }).__qaWhatsApp)).toEqual([]);
      await funnel.getByRole("button", { name: "Agendar agora" }).click();
      await expect.poll(() => page.evaluate(() =>
        (window as Window & { __qaWhatsApp?: string[] }).__qaWhatsApp?.some((href) => /^https:\/\/wa\.me\//.test(href)),
      )).toBe(true);
    });
  }

  test("sem JavaScript: entrada alternativa renderizada no SSR", async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    try {
      await context.route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, (route) => route.abort());
      const page = await context.newPage();
      expect((await page.goto(qa))?.status()).toBe(200);
      await expect(page.locator('noscript a[href="/atendimento"]').first()).toBeVisible();
    } finally {
      await context.close();
    }
  });
});
