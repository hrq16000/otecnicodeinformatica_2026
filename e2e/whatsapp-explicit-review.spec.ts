import { expect, test } from "@playwright/test";
import {
  TRIAGEM,
  avancarAteRevisao,
  instalarCapturaWa,
  preencherTriagemPf,
  urlsWaCapturadas,
} from "./utils/triagem";

test.describe("Contrato universal do CTA contextual", () => {
  test("clique em âncora WhatsApp antes da hidratação é cancelado e retomado pelo funil", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    let release!: () => void;
    const hold = new Promise<void>((resolve) => { release = resolve; });
    let externalRequests = 0;
    let popups = 0;
    await page.context().route("https://wa.me/**", async (route) => {
      externalRequests += 1;
      await route.fulfill({ status: 204, body: "" });
    });
    page.on("popup", () => { popups += 1; });
    await page.route("**/assets/*.js", async (route) => {
      await hold;
      await route.continue();
    });

    try {
      await page.goto("/atendimento-remoto", { waitUntil: "commit" });
      const cta = page.locator('a[data-cta-location="header_agendar"]');
      await expect(cta).toBeVisible();
      await expect(cta).toHaveAttribute("data-wa-funnel", "required");
      await expect(cta).toHaveAttribute("data-wa-message", /atendimento remoto de informática/i);
      expect(await page.locator("html").getAttribute("data-hydrated")).not.toBe("1");

      const origin = page.url();
      await cta.click();
      expect(page.url()).toBe(origin);
      expect(externalRequests).toBe(0);
      expect(popups).toBe(0);

      const queued = await page.evaluate(() => (window as unknown as {
        __waFunnelQueue?: { location: string; message?: string }[];
      }).__waFunnelQueue ?? []);
      expect(queued).toContainEqual({
        location: "header_agendar",
        message: await cta.getAttribute("data-wa-message"),
      });
    } finally {
      release();
    }

    await expect(page.locator(TRIAGEM)).toBeVisible({ timeout: 15000 });
    expect(new URL(page.url()).pathname).toBe("/atendimento-remoto");
  });

  test("WhatsApp só abre depois de prévia contextual e confirmação explícita", async ({ page }) => {
    await instalarCapturaWa(page);
    await page.goto("/atendimento-remoto", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    const aceitar = page.getByRole("button", { name: /Aceitar tudo/i });
    if (await aceitar.count()) await aceitar.first().click().catch(() => undefined);
    const headerCta = page.locator('a[data-cta-location="header_agendar"]');
    await expect(headerCta).toHaveAttribute("data-wa-funnel", "required");
    await headerCta.click();
    const dialog = page.locator(TRIAGEM);
    await expect(dialog).toBeVisible();
    // O clique de origem foi interceptado pelo funil; limpa apenas a captura
    // do clique inicial para medir exclusivamente a abertura final do WhatsApp.
    await page.evaluate(() => {
      (window as unknown as { __waUrlsCapturadas?: string[] }).__waUrlsCapturadas = [];
    });
    await preencherTriagemPf(page);
    await avancarAteRevisao(page);

    const preview = dialog.locator("pre");
    await expect(preview).toBeVisible();
    await expect(preview).toContainText(/atendimento remoto de informática/i);
    const confirm = dialog.getByRole("button", { name: /Confirmar e abrir WhatsApp/i });
    await expect(confirm).toBeDisabled();
    expect(await urlsWaCapturadas(page)).toHaveLength(0);

    const review = dialog.getByRole("checkbox", { name: /Li e revisei a prévia acima/i });
    await review.check();
    await expect(confirm).toBeEnabled();
    await confirm.click();

    await expect.poll(async () => (await urlsWaCapturadas(page)).length).toBe(1);
    const urls = await urlsWaCapturadas(page);
    expect(new URL(urls[0]).searchParams.get("text")).toContain("Contexto: teste de revisão explícita.");
  });
});
