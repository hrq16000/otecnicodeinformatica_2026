import { test, expect } from "@playwright/test";
import { SITE_URL } from "./site-env";

const paths = [
  "/oferta-suporte-curitiba", "/servicos", "/empresas",
  "/servicos/manutencao-de-notebook", "/tecnico-informatica-araucaria",
  "/tecnico-informatica-curitiba", "/bairros/batel", "/bairros/campina-do-siqueira",
  "/problemas", "/problemas/tela-azul", "/equipamentos", "/solucoes",
  "/bairros", "/atendimento-remoto", "/assistencia-tecnica-curitiba",
] as const;
const qa = (path: string) => path + "?utm_source=qa&utm_medium=e2e&utm_campaign=ai_first_f3";
const composer = 'section[data-entry-surface="commercial"], section[data-entry-surface="campaign"]';
const dialog = '[role="dialog"][data-triage="1"]';

for (const width of [390, 768, 1440]) {
  test(`F3 — uma entrada, conteúdo e geometria em ${width}px`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of paths) {
      const response = await page.goto(qa(path), { waitUntil: "domcontentloaded" });
      expect(response?.status(), path).toBe(200);
      await expect(page.locator("h1"), path).toHaveCount(1);
      await expect(page.locator(composer), path).toHaveCount(1);
      await expect(page.locator(composer).locator("textarea"), path).toBeEnabled();
      await expect(page.locator('link[rel="canonical"]'), path).toHaveAttribute("href", SITE_URL + path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), path).toBe(true);
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible()) await reject.click();
      const origin = page.url();
      await page.locator(composer).locator(".oti-entry__suggestions button").first().click();
      await expect(page.locator(composer).locator("textarea"), path).not.toHaveValue("");
      expect(page.url()).toBe(origin);
    }
  });

  test(`F3 — cinco intenções Curitiba em ${width}px sem WhatsApp externo`, async ({ page, context }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    let external = 0;
    await context.route(/https:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//, route => {
      external += 1;
      return route.fulfill({ status: 204 });
    });
    const messages = new Set<string>();
    for (const action of ["hero", "remoto", "presencial", "cobertura", "final"]) {
      await page.goto(qa("/oferta-suporte-curitiba"));
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible()) await reject.click();
      const cta = page.locator(`a[data-cta-location="oferta_suporte_curitiba_${action}"]`);
      await expect(cta).toHaveAttribute("data-wa-funnel", "required");
      await expect(cta).toHaveAttribute("data-ai-entry-campaign-action", action);
      await expect(cta).not.toHaveAttribute("data-ai-entry-city", /.+/);
      messages.add((await cta.getAttribute("data-wa-message"))!);
      const origin = page.url();
      await cta.click();
      await expect(page.locator(dialog)).toBeVisible();
      await expect(page.locator(dialog)).toHaveCount(1);
      await expect(page.locator(dialog).getByRole("radio", { name: /Para mim ou minha residência/i })).toBeVisible();
      await expect(page.locator(dialog).getByRole("radio", { name: /Para uma empresa ou organização/i })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator(dialog)).toBeHidden();
      expect(page.url()).toBe(origin);
    }
    expect(messages.size).toBe(5);
    expect(external).toBe(0);
  });
}

test("F3 — composer gradual no SSR e links acessíveis sem JS", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    for (const path of ["/oferta-suporte-curitiba", "/problemas/tela-azul", "/tecnico-informatica-araucaria"]) {
      const response = await page.goto(new URL(qa(path), baseURL).href);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(composer)).toHaveCount(1);
      await expect(page.locator(composer).locator("textarea")).toBeDisabled();
      await expect(page.locator(composer).locator('a[href="/funil-indisponivel"]')).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + path);
      expect((await page.locator('script[type="application/ld+json"]').allTextContents()).length).toBeGreaterThan(0);
    }
  } finally {
    await context.close();
  }
});
