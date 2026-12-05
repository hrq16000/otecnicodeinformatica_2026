import { expect, test } from "@playwright/test";

const routes = [
  "/servicos/manutencao-de-notebook",
  "/empresas",
  "/solucoes",
  "/tecnico-informatica-pinhais",
  "/bairros/batel",
  "/problemas/notebook-nao-liga",
  "/blog/como-trocar-senha-wifi",
  "/oferta-suporte-curitiba",
  "/atendimento-remoto",
  "/lp4",
  "/lp5",
];

test.describe("Fila Zero R2 — CTA universal", () => {
  for (const [index, route] of routes.entries()) {
    test(`preserva rota, UTM e modal único: ${route}`, async ({ page, context }) => {
      await context.route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, request => request.abort());
      await page.setViewportSize({ width: [390, 768, 1440][index % 3], height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const origin = route + "?utm_source=qa-fila-zero-r2&utm_medium=test";
      expect((await page.goto(origin))?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible().catch(() => false)) await reject.click();
      // Use the route's own current CTA. Frozen LPs are exercised through
      // shared handlers; their snapshots are never changed.
      const local = page.locator('main [data-wa-funnel="required"]:not([disabled]):not([aria-disabled="true"]):visible').first();
      let cta = await local.count() ? local : page.locator('[data-wa-funnel="required"]:not([disabled]):not([aria-disabled="true"]):visible').first();
      if (route === "/oferta-suporte-curitiba") {
        await page.locator('input[name="oti-campaign-device"]').first().check();
        await page.locator('input[name="oti-campaign-symptom"]').first().check();
        cta = page.getByTestId("campaign-quick-continue");
        await expect(cta).toBeEnabled();
      }
      await expect(cta).toBeVisible();
      const href = page.url();
      await cta.click();
      const funnel = page.locator('[role="dialog"][data-triage="1"]');
      await expect(funnel).toBeVisible();
      await expect(funnel).toHaveCount(1);
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      expect(page.url()).toBe(href);
      await expect.poll(() => page.evaluate(() => document.activeElement?.closest('[data-triage="1"]') !== null)).toBe(true);
    });
  }
  test("CTA flutuante abre o mesmo modal, sem navegação externa", async ({ page, context }) => {
    await context.route(/^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/, request => request.abort());
    await page.goto("/servicos?utm_source=qa-fila-zero-r2&utm_medium=test");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await page.getByTestId("whatsapp-float").click();
    await expect(page.locator('[data-triage="1"][role="dialog"]')).toHaveCount(1);
    await expect(page.getByTestId("whatsapp-float")).toBeHidden();
  });
});
