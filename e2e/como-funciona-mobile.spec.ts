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
    const analyze = composer.getByRole("button", { name: "Analisar", exact: true });
    await expect(analyze).toBeDisabled();
    await composer.getByRole("button", { name: "Não liga", exact: true }).click();
    await expect(composer.getByRole("textbox", { name: "O que está acontecendo?" })).toHaveValue("Meu computador não liga.");
    await expect(analyze).toBeEnabled();
    // A Home compacta mantém uma ação de análise e o atalho flutuante; não duplica a entrada.
    await expect(composer.getByRole("button", { name: /continuar sem análise/i })).toHaveCount(0);
    await expect(composer.getByRole("link", { name: /outros canais de atendimento/i })).toHaveCount(0);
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
    const heroRequests: string[] = [];
    page.on("request", request => {
      const path = new URL(request.url()).pathname;
      if (path.startsWith("/fotos/home-2026/hero-")) heroRequests.push(path);
    });
    page.on("pageerror", err => errors.push(err.message));
    const qa = "utm_source=qa&utm_medium=e2e&utm_campaign=cinematic";
    const home = await page.goto(`${BASE}/?${qa}`);
    expect(home?.status()).toBe(200);
    expect(await home!.text()).toContain("oti-home-premium__scene");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator('section[data-entry-surface="home"]')).toHaveCount(1);
    // O Hero aprovado é fotográfico, não um canvas. Verificar geometria
    // reservada no SSR, carregamento real e ausência de movimento.
    const photo = page.locator(".oti-home-premium__scene img");
    await expect(photo).toHaveCount(1);
    await expect(photo).toHaveAttribute("width", "1280");
    await expect(photo).toHaveAttribute("height", "720");
    await expect(photo).toHaveAttribute("alt", /manutenção/i);
    await expect(photo).toHaveAttribute("decoding", "sync");
    await photo.scrollIntoViewIfNeeded();
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((el: HTMLImageElement) =>
      el.complete && el.naturalWidth > 0)).toBe(true);
    // The mobile-device fixture retains its DPR after setViewportSize, even at
    // 1440px. Desktop sizing is now responsive; Firefox's 1x fixture must use
    // 768px, whereas the Pixel/WebKit high-DPR fixtures retain the 1280px photo.
    const expectedPhoto = `/fotos/home-2026/hero-${width < 720 ? "640-compact-v2.avif" : width < 1024 ? "640.webp" : mobileDevice.deviceScaleFactor === 1 ? "768.webp" : "1280.webp"}`;
    await expect.poll(() => photo.evaluate((el: HTMLImageElement) =>
      new URL(el.currentSrc).pathname)).toBe(expectedPhoto);
    expect(heroRequests).toEqual([expectedPhoto]);
    if (width < 1024) {
      await expect(page.locator(`head link[rel="preload"][as="image"][href="${expectedPhoto}"]`)).toHaveCount(1);
    } else {
      // The href is the fallback for user agents without responsive preload;
      // imagesrcset/sizes select the matching candidate on modern browsers.
      const preload = page.locator('head link[rel="preload"][as="image"][media="(min-width: 1024px)"]');
      const source = page.locator('.oti-home-premium__scene picture source[media="(min-width: 1024px)"]');
      await expect(preload).toHaveCount(1);
      await expect(preload).toHaveAttribute("href", "/fotos/home-2026/hero-960.webp");
      await expect(preload).toHaveAttribute("imagesrcset", "/fotos/home-2026/hero-768.webp 768w, /fotos/home-2026/hero-960.webp 960w, /fotos/home-2026/hero-1280.webp 1280w");
      await expect(source).toHaveCount(1);
      await expect(source).toHaveAttribute("srcset", (await preload.getAttribute("imagesrcset"))!);
      await expect(preload).toHaveAttribute("imagesizes", "(min-width: 1536px) 800px, (min-width: 1280px) 720px, 640px");
      await expect(source).toHaveAttribute("sizes", (await preload.getAttribute("imagesizes"))!);
      await expect(preload).toHaveAttribute("fetchpriority", "high");
    }
    const servicePhotos = page.locator(".oti-home-services__media img");
    await expect(servicePhotos).toHaveCount(6);
    for (const servicePhoto of await servicePhotos.all()) {
      await servicePhoto.scrollIntoViewIfNeeded();
      await expect(servicePhoto).toHaveAttribute("src", /^\/fotos\/home-2026\//);
      // All three sampled widths have cards smaller than 480 CSS pixels.
      // 1x uses the existing compact rendition; high-DPR fixtures retain 768w.
      const compact = mobileDevice.deviceScaleFactor === 1;
      const original = (await servicePhoto.getAttribute("src"))!;
      const expected = compact ? original.replace(/\.webp$/, "-480.webp") : original;
      await expect(servicePhoto).toHaveAttribute("loading", "lazy");
      await expect(servicePhoto).toHaveAttribute("fetchpriority", "low");
      await expect(servicePhoto).toHaveAttribute(
        "srcset", `${original.replace(/\.webp$/, "-480.webp")} 480w, ${original} 768w`,
      );
      await expect(servicePhoto).toHaveAttribute("sizes", /^auto,/);
      await expect.poll(() => servicePhoto.evaluate((el: HTMLImageElement) => ({
        src: el.currentSrc ? new URL(el.currentSrc).pathname : "",
        complete: el.complete && el.naturalWidth > 0,
      }))).toEqual({ src: expected, complete: true });
      // Width-descriptor images report density-corrected naturalWidth;
      // inspect the selected file without srcset to check its real pixels.
      const dimensions = await servicePhoto.evaluate(async (el: HTMLImageElement) => {
        const file = new Image();
        file.src = el.currentSrc;
        await file.decode();
        return { width: file.naturalWidth, height: file.naturalHeight };
      });
      expect(dimensions).toEqual({
        width: compact ? 480 : 768,
        height: compact ? 270 : 432,
      });
    }
    expect(new Set(await servicePhotos.evaluateAll(imgs =>
      imgs.map(img => img.getAttribute("src")))).size).toBe(6);
    const bridgePhoto = page.locator('#encontre-tecnico-perto img[src="/fotos/estacao-trabalho-desktop.webp"]');
    await expect(bridgePhoto).toHaveCount(1);
    await expect(bridgePhoto).toHaveAttribute("loading", "lazy");
    await expect(bridgePhoto).toHaveAttribute("fetchpriority", "low");
    await expect(bridgePhoto).toHaveAttribute("alt", "");
    if (width >= 1024) {
      await bridgePhoto.scrollIntoViewIfNeeded();
      await expect(bridgePhoto).toBeVisible();
      await expect.poll(() => bridgePhoto.evaluate((el: HTMLImageElement) =>
        el.complete && el.naturalWidth === 1024 && el.naturalHeight === 765)).toBe(true);
    }
    await expect(photo).toHaveCSS("animation-name", "none");
    await expect(photo).toHaveCSS("transform", "none");
    await expect(page.locator(".oti-home-premium canvas, .oti-core__canvas")).toHaveCount(0);
    const simulator = page.getByRole("region", { name: "O que uma otimização pode mudar?" });
    const simulatorDisclosure = page.locator("summary").filter({ hasText: "Simulador de desempenho — exemplo demonstrativo" });
    await expect(simulatorDisclosure).toBeVisible();
    await simulatorDisclosure.focus();
    await simulatorDisclosure.press("Enter");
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

// Candidate integration: the location is optional, confirmed deliberately,
// and an unavailable network suggestion does not block the canonical funnel.
for (const width of [390, 768, 1440]) {
  test(`Home Local First: composição e fallback de localidade em ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 });
    const origin = new URL(BASE).origin;
    let suggestions = 0;
    let whatsapp = 0;
    await context.route("**/*", route => {
      const req = route.request();
      const url = new URL(req.url());
      if (/^(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)$/.test(url.hostname)) whatsapp++;
      if (url.origin !== origin) return route.abort();
      if (req.method() === "POST" && req.headers()["x-tsr-serverfn"] === "true") {
        suggestions++;
        return route.abort("failed");
      }
      return route.continue();
    });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    expect((await page.goto(`${BASE}/?utm_source=qa&utm_medium=e2e&utm_campaign=local_first`))?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator(".oti-home-services__card")).toHaveCount(6);
    await expect(page.locator(".home-trust-strip-shell")).toHaveCount(1);
    await expect(page.locator("#faq")).toHaveCount(1);
    expect(await page.evaluate(() => {
      const selectors = [
        "header[data-testid='site-header']", ".oti-home-premium", ".home-trust-strip-shell",
        ".oti-home-services", "#home-attendance-coverage", ".home-trust-process",
        ".home-trust-knowledge", "#faq", "#home-final-cta", "footer",
      ];
      const nodes = selectors.map(selector => document.querySelector(selector));
      return nodes.every((node, index) => node && (index === 0 ||
        Boolean(nodes[index - 1]?.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)));
    })).toBe(true);

    const composer = page.locator('section[data-entry-surface="home"]');
    const reject = page.getByRole("button", { name: /^Recusar$/i });
    if (await reject.isVisible()) await reject.click();
    await expect(composer).toBeVisible();
    await expect(page.getByRole("region", { name: "Onde precisa de atendimento?" })).toHaveCount(0);
    await expect.poll(() => suggestions).toBeGreaterThanOrEqual(1);
    await composer.getByRole("textbox", { name: "O que está acontecendo?" }).fill("Meu notebook precisa de ajuda.");
    await composer.getByRole("button", { name: "Não liga", exact: true }).click();
    await expect(composer.getByRole("textbox", { name: "O que está acontecendo?" })).toHaveValue("Meu notebook precisa de ajuda. Meu computador não liga.");
    // Edite o relato para o caso real de roteador; não dependa de IA ou geolocalização.
    await composer.getByRole("textbox", { name: "O que está acontecendo?" }).fill("O Wi-Fi fica caindo durante o uso.");
    await composer.getByRole("button", { name: "Analisar", exact: true }).click();
    const chat = page.getByRole("dialog", { name: "Triagem técnica" });
    await expect(chat).toBeVisible();
    const conversation = chat.getByRole("log");
    await expect(conversation).toContainText("O atendimento é para sua casa ou empresa?");
    await expect(chat.getByRole("button", { name: "Para uma empresa ou organização", exact: true })).toBeVisible();
    await chat.getByRole("button", { name: "Para mim ou minha residência", exact: true }).click();
    await expect(conversation).toContainText("O problema está no roteador, computador ou outro equipamento?");
    await chat.getByRole("button", { name: "Roteador", exact: true }).click();
    // Depois de duas respostas, o handoff é automático. O funil recebe os
    // dados já informados e pergunta os campos técnicos ainda pendentes.
    const modal = page.locator('[role="dialog"][data-triage="1"]');
    await expect(modal).toHaveCount(1);
    await expect(modal).toBeVisible();
    await expect(chat).toBeHidden();
    await expect(modal.getByPlaceholder("Ex.: micro-ondas, drone, impressora 3D…")).toHaveValue("roteador");
    await expect(modal.getByPlaceholder("Descreva o defeito com o máximo de detalhes.")).toHaveValue(/Wi-Fi fica caindo/);
    await expect(modal.getByRole("radio", { name: "Não", exact: true })).toHaveAttribute("aria-checked", "false");
    await expect(modal.getByRole("radio", { name: /Para mim ou minha residência/i })).toHaveCount(0);
    await expect(modal.getByRole("button", { name: "Continuar", exact: true })).toHaveAttribute("aria-disabled", "true");
    expect(whatsapp).toBe(0);
    expect(errors).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
}
