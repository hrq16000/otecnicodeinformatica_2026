import { test, expect, type Page } from "@playwright/test";

/**
 * GATE E2E — CTAs de WhatsApp do cluster /problemas.
 *
 * Valida os fallbacks públicos e cliques no funil (wa.me interceptado):
 *  1. todo link wa.me carrega text + utm_source/medium/campaign/content/term,
 *     rota, sintoma, seção e variante;
 *  2. a seção do link bate com a seção da página (topo, faq-N…);
 *  3. a faixa de rolagem acompanha a leitura;
 *  4. a variante do A/B (msg_a/msg_b) permanece a MESMA entre o hub e as
 *     páginas de sintoma, no mesmo dispositivo.
 */

const SINTOMA = "/problemas/tela-azul";
const SLUG = "tela-azul";
const qa = (path: string) => path + "?utm_source=qa&utm_medium=e2e&utm_campaign=ai_first_f3";
const TRIAGE = '[role="dialog"][data-triage="1"]';
/** Só os CTAs do cluster (têm `sintoma=`); CTAs globais do header/float ficam fora. */
const SEL_CTA = 'a[href*="sintoma="]';

async function bloquearWa(page: Page) {
  await page.route(/(wa\.me|api\.whatsapp\.com)/, (route) =>
    route.fulfill({ status: 204, body: "" }),
  );
}

function params(href: string) {
  return new URL(href, "https://wa.me").searchParams;
}

test.describe("/problemas — links de WhatsApp com atribuição completa", () => {
  test("todo CTA carrega UTM, rota, sintoma, seção e variante", async ({ page }) => {
    await bloquearWa(page);
    await page.goto(qa(SINTOMA));
    await page.waitForLoadState("networkidle");

    const hrefs = await page.$$eval(SEL_CTA, (as) => as.map((a) => a.getAttribute("href") || ""));
    expect(hrefs.length).toBeGreaterThan(0);

    for (const href of hrefs) {
      const p = params(href);
      expect(p.get("text")?.length ?? 0, `sem mensagem: ${href}`).toBeGreaterThan(10);
      expect(p.get("utm_source")).toBeTruthy();
      expect(p.get("utm_medium")).toBe("cta_problema");
      expect(p.get("utm_campaign")).toBe(SLUG);
      expect(p.get("utm_content")).toMatch(/^problemas_/);
      expect(p.get("utm_term")).toMatch(/^msg_(a|b)$/);
      expect(p.get("rota")).toBe(SINTOMA);
      expect(p.get("sintoma")).toBe(SLUG);
      expect(p.get("secao")).toBeTruthy();
      expect(p.get("variante")).toMatch(/^(a|b)$/);
      expect(Number(p.get("rolagem"))).toBeGreaterThanOrEqual(0);
    }
  });

  test("a FAQ mantém seção/rolagem e abre o funil sem dados privados na URL", async ({ page, context }) => {
    let external = 0;
    await context.route(/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)/, route => {
      external += 1;
      return route.fulfill({ status: 204 });
    });
    await page.goto(qa(SINTOMA));
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
    const composer = page.locator('section[data-entry-surface="commercial"]');
    await expect(composer).toHaveCount(1);
    const description = composer.locator("textarea");
    await expect(description).toBeEnabled();
    await description.fill("Notebook com tela azul — relato sintético QA");

    const faq = page.locator("#faq-1");
    await faq.scrollIntoViewIfNeeded();
    const link = faq.locator(SEL_CTA).first();
    await expect(link).toHaveAttribute("data-wa-funnel", "required");
    await expect.poll(async () => Number(params((await link.getAttribute("href")) || "").get("rolagem"))).toBeGreaterThan(0);
    const href = (await link.getAttribute("href")) || "";
    const p = params(href);
    expect(p.get("secao")).toBe("faq-1");
    expect(p.get("dispositivo")).toBeNull();
    expect(decodeURIComponent(href)).not.toContain("relato sintético QA");
    const origin = page.url();
    await link.click();
    const dialog = page.locator(TRIAGE);
    await expect(dialog).toBeVisible();
    await expect(page.locator(TRIAGE)).toHaveCount(1);
    await expect(dialog.getByRole("radio", { name: /Para mim ou minha residência/i })).toBeVisible();
    expect(page.url()).toBe(origin);
    expect(external).toBe(0);
  });

  test("a variante A/B permanece ao atravessar o hub neutro e recarregar", async ({ page }) => {
    await bloquearWa(page);
    await page.goto(qa(SINTOMA));
    await page.waitForFunction(() => /(?:^|; )wa_variant_problemas=(a|b)(?:;|$)/.test(document.cookie));
    const first = page.locator(SEL_CTA).first();
    await expect.poll(async () => params((await first.getAttribute("href")) || "").get("variante")).toBe(await page.evaluate(() => document.cookie.match(/(?:^|; )wa_variant_problemas=(a|b)(?:;|$)/)?.[1]));
    await expect(first).toBeVisible();
    const variant = params((await first.getAttribute("href")) || "").get("variante");
    expect(variant).toMatch(/^(a|b)$/);

    await page.goto(qa("/problemas"));
    await expect(page.locator('section[data-entry-surface="commercial"]')).toHaveCount(1);
    // Não pré-selecionar um sintoma arbitrário no hub.
    await expect(page.locator("#triagem-sintoma")).toHaveCount(0);
    await expect(page.locator(SEL_CTA)).toHaveCount(0);
    await page.goto(qa("/problemas/wifi-instavel"));
    await expect(page.locator(SEL_CTA).first()).toBeVisible();
    expect(params((await page.locator(SEL_CTA).first().getAttribute("href")) || "").get("variante")).toBe(variant);

    await page.reload();
    await expect(page.locator(SEL_CTA).first()).toBeVisible();
    expect(params((await page.locator(SEL_CTA).first().getAttribute("href")) || "").get("variante")).toBe(variant);
  });
});
