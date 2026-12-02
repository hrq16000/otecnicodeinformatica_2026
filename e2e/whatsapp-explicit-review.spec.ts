import { expect, test } from "@playwright/test";
import {
  TRIAGEM,
  avancarAteRevisao,
  instalarCapturaWa,
  preencherTriagemPf,
  urlsWaCapturadas,
} from "./utils/triagem";

test.describe("Contrato universal do CTA contextual", () => {
  test("CTAs compartilhados mantêm contexto e cabem nos viewports principais", async ({ page }) => {
    for (const width of [390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/atendimento-remoto", { waitUntil: "domcontentloaded" });
      await page.waitForLoadState("networkidle");
      const ctas = page.locator('[data-wa-funnel="required"][data-wa-message]');
      const count = await ctas.count();
      expect(count).toBeGreaterThan(2);
      let contextualMessageFound = false;
      for (let index = 0; index < count; index += 1) {
        const cta = ctas.nth(index);
        expect(await cta.getAttribute("data-cta-location")).toBeTruthy();
        const message = await cta.getAttribute("data-wa-message");
        expect(message?.trim().length).toBeGreaterThan(0);
        if (/atendimento remoto de informática/i.test(message || "")) contextualMessageFound = true;
        const bounds = await cta.evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return { left: rect.left, right: rect.right, width: rect.width };
        });
        if (bounds.width > 0) {
          expect(bounds.left).toBeGreaterThanOrEqual(-1);
          expect(bounds.right).toBeLessThanOrEqual(width + 1);
        }
      }
      expect(contextualMessageFound).toBe(true);
    }
  });

  test("modal mantém foco, fecha por Escape e devolve foco ao CTA de origem", async ({ page }) => {
    await page.goto("/atendimento-remoto", { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    const cta = page.locator('a[data-cta-location="float"]');
    await cta.focus();
    await cta.press("Enter");
    const dialog = page.locator(TRIAGEM);
    await expect(dialog).toBeVisible();
    const focusInside = await page.evaluate(() => {
      const modal = document.querySelector('[role="dialog"]');
      return !!modal && modal.contains(document.activeElement);
    });
    expect(focusInside).toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(page.locator('a[data-cta-location="float"]')).toBeFocused();
  });

  test("SSR mantém fallback contextual funcional sem JavaScript", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    const page = await context.newPage();
    await page.goto("/atendimento-remoto", { waitUntil: "domcontentloaded" });
    const cta = page.locator('a[data-cta-location="float"]');
    const href = await cta.getAttribute("href");
    expect(href).toContain("wa.me");
    expect(new URL(href!).searchParams.get("text")).toContain("atendimento remoto de informática");
    await expect(cta).toHaveAttribute("data-wa-funnel", "required");
    await context.close();
  });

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
      const cta = page.locator('a[data-cta-location="float"]');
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
        location: "float",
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
    const headerCta = page.locator('a[data-cta-location="float"]');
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
    expect(new URL(urls[0]).searchParams.get("text")).toContain("atendimento remoto de informática");
  });

  test("formulário empresarial exige revisão antes do WhatsApp", async ({ page }) => {
    await instalarCapturaWa(page);
    await page.goto("/empresas", { waitUntil: "domcontentloaded" });

    await page.getByLabel("Empresa").fill("ACME Serviços");
    await page.getByLabel("Responsável").fill("Ana Silva");
    await page.getByLabel("WhatsApp para contato").fill("41999998888");
    await page.getByLabel("Equipamentos (aproximado)").fill("12");
    await page.getByLabel("Região / bairro do atendimento").fill("Curitiba - Batel");
    await page.getByLabel("O que está acontecendo").fill("Rede instável e estações sem acesso.");

    await page.getByRole("button", { name: /Revisar solicitação/i }).click();
    const review = page.getByRole("region", { name: /Revise a solicitação empresarial/i });
    await expect(review).toBeVisible();
    await expect(review.getByRole("heading", { name: /Revise a solicitação empresarial/i })).toBeFocused();
    const preview = review.locator("pre");
    await expect(preview).toContainText("ACME Serviços");
    await expect(preview).toContainText("Ana Silva");
    await expect(preview).toContainText("41999998888");

    const link = review.getByRole("link", { name: /Confirmar e abrir WhatsApp/i });
    await expect(link).toHaveAttribute("aria-disabled", "true");
    expect(await urlsWaCapturadas(page)).toHaveLength(0);
    await review.getByRole("checkbox").check();
    await expect(link).toHaveAttribute("aria-disabled", "false");
    await page.getByLabel("Responsável").fill("Ana Souza");
    await expect(preview).toContainText("Ana Souza");
    await expect(link).toHaveAttribute("aria-disabled", "true");
    await review.getByRole("checkbox").check();
    await expect(link).toHaveAttribute("aria-disabled", "false");
    await link.click();

    await expect.poll(async () => (await urlsWaCapturadas(page)).length).toBe(1);
    expect(new URL((await urlsWaCapturadas(page))[0]).searchParams.get("text")).toContain("Atendimento empresarial");
  });

  test("proposta de mídia exige revisão antes do WhatsApp", async ({ page }) => {
    await instalarCapturaWa(page);
    await page.goto("/anuncie", { waitUntil: "domcontentloaded" });

    await page.getByLabel("Empresa ou marca").fill("ACME Serviços");
    await page.getByRole("button", { name: /Revisar proposta de mídia/i }).click();

    const review = page.getByRole("region", { name: /Revise a proposta de mídia/i });
    await expect(review).toBeVisible();
    await expect(review.getByRole("heading", { name: /Revise a proposta de mídia/i })).toBeFocused();
    await expect(review.locator("pre")).toContainText("ACME Serviços");
    const link = review.getByRole("link", { name: /Confirmar e abrir WhatsApp/i });
    await expect(link).toHaveAttribute("aria-disabled", "true");
    expect(await urlsWaCapturadas(page)).toHaveLength(0);

    await review.getByRole("checkbox").check();
    await expect(link).toHaveAttribute("aria-disabled", "false");
    await page.getByLabel("Empresa ou marca").fill("ACME Atualizada");
    await expect(review.locator("pre")).toContainText("ACME Atualizada");
    await expect(link).toHaveAttribute("aria-disabled", "true");
    await review.getByRole("checkbox").check();
    await expect(link).toHaveAttribute("aria-disabled", "false");
    await link.click();
    await expect.poll(async () => (await urlsWaCapturadas(page)).length).toBe(1);
    expect(new URL((await urlsWaCapturadas(page))[0]).searchParams.get("text")).toContain("proposta de mídia");
  });

  test("formulários mantêm fallback contextual SSR sem JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();

    await page.goto("/empresas", { waitUntil: "domcontentloaded" });
    const businessFallback = page.locator('a[data-cta-location="empresas_nojs_fallback"]');
    await expect(businessFallback).toBeVisible();
    await expect(businessFallback).toHaveAttribute("href", /wa\.me\//);
    expect(new URL((await businessFallback.getAttribute("href"))!).searchParams.get("text")).not.toContain("ACME");

    await page.goto("/anuncie", { waitUntil: "domcontentloaded" });
    const mediaFallback = page.locator('a[data-cta-location="anuncie_nojs_fallback"]');
    await expect(mediaFallback).toBeVisible();
    await expect(mediaFallback).toHaveAttribute("href", /wa\.me\//);

    await context.close();
  });
});
