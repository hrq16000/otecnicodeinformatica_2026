import { test, expect, type Page } from "@playwright/test";
import { mobileDevice } from "./fixtures/mobile-device";

const BASE = process.env.E2E_BASE_URL || "http://localhost:8080";

test.use({ ...mobileDevice });

// A triagem já contém respostas. Verifique a confirmação nativa, sem
// desabilitá-la e sem depender do auto-dismiss padrão do Playwright.
async function confirmTriageClose(page: Page, action: () => Promise<void>) {
  const confirmation = page.waitForEvent("dialog").then(async prompt => {
    try {
      expect(prompt.type()).toBe("confirm");
      expect(prompt.message()).toContain("Fechar a triagem?");
    } finally { await prompt.accept(); }
  });
  await Promise.all([confirmation, action()]);
}


test.describe("Home mobile — triagem, WhatsApp e CLS", () => {
  test("CTAs WhatsApp permanecem clicáveis e sem links tel:", async ({ page }) => {
    // Coletor de CLS via PerformanceObserver
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as PerformanceEntry[]) {
          const e = entry as PerformanceEntry & {
            hadRecentInput?: boolean;
            value?: number;
          };
          if (!e.hadRecentInput && typeof e.value === "number") {
            (window as unknown as { __cls: number }).__cls += e.value;
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    await page.goto(BASE + "/?utm_source=qa-ai-first-f2&utm_medium=test", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");

    // Hidratação básica do hero antes do fallback
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Regra do projeto: sem links tel:
    const telCount = await page.locator('a[href^="tel:"]').count();
    expect(telCount).toBe(0);

    // O redesign usa triagem na home e o botão flutuante abre o funil.
    const composer = page.locator('section[data-entry-surface="home"]');
    await expect(composer).toHaveCount(1);
    await expect(composer).toBeVisible();
    const analyze = composer.getByRole("button", { name: /analisar e preparar atendimento/i });
    await expect(analyze).toBeDisabled();
    await composer.getByRole("button", { name: "Não liga", exact: true }).click();
    await expect(composer.getByRole("textbox", { name: "O que está acontecendo?" })).toHaveValue("Meu computador não liga.");
    await expect(analyze).toBeEnabled();
    await expect(composer.getByRole("button", { name: /continuar sem análise/i })).toBeEnabled();
    await expect(composer.getByRole("link", { name: /outros canais de atendimento/i })).toHaveAttribute("href", "/contato");
    const floating = page.getByTestId("whatsapp-float");
    // O atalho não deve encobrir a edição do relato. Ao sair do campo,
    // a mesma ação volta a estar disponível e precisa abrir o funil.
    const symptom = composer.getByRole("textbox", { name: "O que está acontecendo?" });
    await expect(symptom).toBeFocused();
    await expect(floating).toBeHidden();
    await symptom.blur();
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible().catch(() => false)) await reject.click();
    await expect(floating).toBeVisible();
    await floating.click();
    const modal = page.getByRole("dialog").filter({ hasText: /Triagem antes do atendimento/i });
    await expect(modal).toBeVisible();

    await expect(modal.getByText(/Triagem antes do atendimento/i)).toBeVisible();
    await modal.getByRole("radio", { name: /Para mim ou minha residência/i }).click();
    await expect(modal.getByText(/Qual o equipamento/i)).toBeVisible();

    // Cancelar a confirmação mantém o formulário e as respostas.
    const cancel = page.waitForEvent("dialog").then(async prompt => { await prompt.dismiss(); });
    await Promise.all([cancel, modal.getByRole("button", { name: /fechar|close/i }).click()]);
    await expect(modal).toBeVisible();
    await expect(modal.getByText(/Qual o equipamento/i)).toBeVisible();
    await confirmTriageClose(page, () => modal.getByRole("button", { name: /fechar|close/i }).click());
    await expect(modal).toBeHidden();

    const policies = page.getByRole("link", { name: "Ver preços e políticas", exact: true });
    await policies.scrollIntoViewIfNeeded();
    await expect(policies).toHaveAttribute("href", "/precos-e-politicas");
    await expect(floating).toBeVisible();
    await expect(floating).toBeEnabled();

    // CLS abaixo do limite aceitável após interações
    await page.waitForTimeout(800);
    const cls = await page.evaluate(
      () => (window as unknown as { __cls: number }).__cls || 0,
    );
    expect(cls, `CLS regrediu: ${cls}`).toBeLessThan(0.1);
  });
});

// Tech-Noir: execute in the existing blocking functional job. External
// requests are intercepted; never generate a real conversation or lead.
for (const [width, variant, title] of [
  [390, "gamer", "Seu PC gamer perdeu desempenho?"],
  [768, "notebook", "Seu notebook está falhando?"],
  [1440, "urgente", "Precisa de orientação técnica com urgência?"],
] as const) {
  test(`Home e campanha cinematográfica ${width}px (SSR, teclado e triagem)`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const origin = new URL(BASE).origin;
    let whatsapp = 0;
    await context.route("**/*", route => {
      const url = new URL(route.request().url());
      if (/^(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)$/.test(url.hostname)) whatsapp++;
      return url.origin === origin ? route.continue() : route.abort();
    });
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    const qa = "utm_source=qa&utm_medium=e2e&utm_campaign=cinematic";
    expect((await page.goto(`${BASE}/?${qa}`))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator('section[data-entry-surface="home"]')).toHaveCount(1);
    await expect(page.locator(".oti-core__static")).toBeVisible();
    await expect(page.locator(".oti-core__canvas")).toBeHidden();
    const simulator = page.getByRole("region", { name: "O que uma otimização pode mudar?" });
    await expect(simulator.getByText(/Simulação fictícia/)).toBeVisible();
    const slider = simulator.getByRole("slider");
    await expect(slider).toBeEnabled();
    await slider.focus(); await slider.press("End");
    await expect(slider).toHaveValue("100");
    await expect(simulator).toContainText("60 FPS");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    const campaignUrl = `${BASE}/oferta-suporte-curitiba?campanha=${variant}&${qa}`;
    expect((await page.goto(campaignUrl))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator("h1")).toContainText(title);
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/oferta-suporte-curitiba$/);
    await expect(page.locator('section[data-entry-surface="campaign"]')).toHaveCount(1);
    const quick = page.getByRole("region", { name: "Prepare seu chamado" });
    const next = quick.getByTestId("campaign-quick-continue");
    await expect(next).toBeDisabled();
    await quick.getByText("Notebook", { exact: true }).click();
    await expect(next).toBeDisabled();
    await quick.getByText("Não liga", { exact: true }).click();
    await expect(quick.getByTestId("campaign-quick-report")).toContainText("Notebook");
    await expect(next).toBeEnabled();
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
    const before = page.url();
    await next.click();
    const dialog = page.locator('[role="dialog"][data-triage="1"]');
    await expect(dialog).toHaveCount(1);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("radio", { name: /Para mim ou minha residência/i })).toBeVisible();
    await confirmTriageClose(page, () => page.keyboard.press("Escape"));
    await expect(dialog).toBeHidden();
    expect(page.url()).toBe(before);
    expect(whatsapp).toBe(0);
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
