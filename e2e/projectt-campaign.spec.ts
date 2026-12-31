import { expect, test, type Locator } from "@playwright/test";

test.describe("PROJECTT security campaign", () => {
  test("keeps the initial campaign layout stable", async ({ page, browserName }) => {
    if (browserName !== "chromium") test.skip();
    await page.addInitScript(() => {
      const target = window as Window & {
        __projecttLayoutShifts?: Array<{ value: number; sources: Array<{ node: string | null; previous: DOMRectReadOnly; current: DOMRectReadOnly }> }>;
      };
      target.__projecttLayoutShifts = [];
      if (!PerformanceObserver.supportedEntryTypes.includes("layout-shift")) return;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
          sources?: Array<{ node: Node | null; previousRect: DOMRectReadOnly; currentRect: DOMRectReadOnly }>;
        }>) {
          if (entry.hadRecentInput) continue;
          target.__projecttLayoutShifts?.push({
            value: entry.value,
            sources: (entry.sources ?? []).map((source) => ({
              node: source.node instanceof Element
                ? `${source.node.tagName.toLowerCase()}#${(source.node as HTMLElement).id}.${String((source.node as HTMLElement).className).replace(/\\s+/g, ".")}`
                : null,
              previous: source.previousRect,
              current: source.currentRect,
            })),
          });
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/seguranca-eletronica", { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1800);
    const shifts = await page.evaluate(() => {
      const entries = (window as Window & { __projecttLayoutShifts?: Array<{ value: number; sources: unknown[] }> }).__projecttLayoutShifts ?? [];
      return { cls: entries.reduce((sum, entry) => sum + entry.value, 0), entries };
    });
    console.log("PROJECTT_LAYOUT_SHIFT_DIAGNOSTIC", JSON.stringify(shifts));
    expect(shifts.cls).toBeLessThanOrEqual(0.1);
  });

  test("emits title, description and noindex in the server-rendered HTML", async ({ request }) => {
    const response = await request.get("/seguranca-eletronica");
    expect(response.ok()).toBe(true);
    const html = await response.text();
    const image = html.match(/property="og:image" content="([^"]+)"/)?.[1];
    expect(image).toMatch(/^https:\/\/otecnicodeinformatica\.com\.br\/campaigns\/projectt\/assets\/projectt-social\.png(\?|$)/);
    expect(html).toContain(`property="og:image:secure_url" content="${image}"`);
    expect(html).toContain(`name="twitter:image" content="${image}"`);
    expect(html).toContain('property="og:image:type" content="image/png"');
    expect(html).toContain('property="og:image:width" content="1200"');
    expect(html).toContain('property="og:image:height" content="630"');
    const asset = await request.get(new URL(image!).pathname);
    expect(asset.status()).toBe(200);
    expect(asset.headers()["content-type"]).toContain("image/png");
    expect(html).toMatch(/<title>Segurança eletrônica para condomínios e empresas \| OTI × PROJECTT<\/title>/);
    expect(html).toMatch(/<meta name="description" content="Conheça a experiência PROJECTT/);
    expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
  });

  test("renders the campaign and uses the canonical evaluation engine", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(String(error)));
    await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#projectt-campaign h1")).toContainText("Seu condomínio");
    const otiLogo = page.locator("#projectt-campaign .top .brand img");
    await expect(otiLogo).toBeVisible();
    await expect(otiLogo).toHaveAttribute("alt", /O Técnico de Informática/);
    await expect.poll(() => otiLogo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await page.waitForFunction(() => document.querySelector("#projectt-campaign")?.classList.contains("js"));
    const finalScene = page.locator('.scene-choice[data-scene="2"]');
    await finalScene.click();
    await expect(page.locator('.scene-img[data-visual="2"]')).toHaveClass(/scene-active/);
    await expect(page.locator("#scene-number")).toHaveText("03 / 03");

    const motionToggle = page.locator(".motion-toggle");
    await motionToggle.click();
    await expect(motionToggle).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#projectt-campaign")).toHaveClass(/motion-paused/);
    const administrationTab = page.getByRole("tab", { name: /Administração/ });
    await administrationTab.click();
    const administrationPanel = page.locator("#panel-gestao");
    await expect(administrationPanel).toBeVisible();
    await expect(administrationPanel).toHaveCSS("opacity", "1");
    await expect(administrationPanel).toHaveCSS("transform", "none");
    await expect(administrationPanel.getByRole("link", { name: /Solicitar avaliação/ })).toBeVisible();
    await motionToggle.click();

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

    const campaignCtas = page.locator('a[data-projectt-open="true"]');
    const ctaMeta = await campaignCtas.evaluateAll((anchors) => anchors.map((anchor) => ({
      location: anchor.getAttribute("data-cta-location"),
      waFunnel: anchor.getAttribute("data-wa-funnel"),
      message: anchor.getAttribute("data-wa-message"),
    })));
    expect(ctaMeta).toHaveLength(8);
    expect(ctaMeta.every((item) => Boolean(item.location) && item.waFunnel === "required" && Boolean(item.message))).toBe(true);
    expect(new Set(ctaMeta.map((item) => item.location)).size).toBe(8);

    const opener = page.locator('a[data-projectt-open="true"]:visible').first();
    await expect(opener).toHaveAttribute("data-wa-funnel", "required");
    await opener.click();
    const dialog = page.locator('[data-projectt-funnel="1"]');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Qual é o seu empreendimento?" })).toBeVisible();
    await expect(dialog).toHaveClass(/landing-dark/);
    const contrastTokens = await dialog.evaluate((element) => {
      const styles = getComputedStyle(element);
      return {
        foreground: styles.getPropertyValue("--foreground").trim(),
        card: styles.getPropertyValue("--card").trim(),
      };
    });
    expect(contrastTokens.foreground).toBe("40 33% 97%");
    expect(contrastTokens.card).toBe("187 40% 17%");

    await dialog.getByRole("radio", { name: "Condomínio residencial" }).click();
    await dialog.getByLabel("Seu nome").fill("Pessoa QA");
    await dialog.getByRole("button", { name: "Continuar" }).click();

    await expect(dialog.getByRole("heading", { name: "O que deseja avaliar ou modernizar?" })).toBeVisible();
    await dialog.getByRole("checkbox", { name: "Controle de acesso" }).click();
    await dialog.getByRole("checkbox", { name: "CFTV / câmeras" }).click();
    await dialog.getByRole("radio", { name: "31 a 60 unidades / acessos" }).click();
    await dialog.getByRole("button", { name: "Continuar" }).click();

    await expect(dialog.getByRole("heading", { name: "Onde está o empreendimento?" })).toBeVisible();
    await expect(dialog.getByText("Prefere pelo CEP? (opcional)")).toBeVisible();
    await dialog.getByLabel("Cidade / UF do empreendimento").fill("Curitiba / PR");
    await dialog.getByRole("button", { name: "Continuar" }).click();

    await expect(dialog.getByRole("heading", { name: "Antes de registrar" })).toBeVisible();
    const consent = dialog.getByRole("checkbox");
    await consent.nth(0).click();
    await consent.nth(1).click();
    await dialog.getByRole("button", { name: "Continuar" }).click();

    await expect(dialog.getByRole("heading", { name: "Revise sua solicitação" })).toBeVisible();
    await expect(dialog).toContainText("Curitiba / PR");
    await expect(dialog).toContainText("Controle de acesso");
    await expect(dialog).toContainText("CFTV / câmeras");
    await expect(dialog.locator('a[href*="wa.me/"]')).toHaveCount(0);
    await expect(page.locator('[data-testid="whatsapp-float"]')).toBeHidden();
    const currentUrl = new URL(page.url());
    expect(currentUrl.pathname).toBe("/seguranca-eletronica");
    expect(currentUrl.searchParams.get("utm_source")).toBe("qa");

    await dialog.getByRole("button", { name: "Fechar solicitação" }).click();
    await expect(opener).toBeFocused();
    await opener.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "Revise sua solicitação" })).toBeVisible();
    await expect(dialog).toContainText("Curitiba / PR");
    await expect(dialog).toContainText("Controle de acesso");
    expect(errors).toEqual([]);
  });

  test("all eight campaign CTAs open the dedicated PROJECTT funnel and stay on the landing", async ({ page }) => {
    await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector("#projectt-campaign")?.classList.contains("js"));
    const locations = [
      "header", "hero", "service_residents", "service_administration",
      "service_digital_access", "final_cta", "footer", "sticky",
    ];
    const dialog = page.locator('[data-projectt-funnel="1"]');

    for (const location of locations) {
      const cta = page.locator(`#projectt-campaign a[data-projectt-open="true"][data-cta-location="${location}"]`);
      await expect(cta).toHaveAttribute("href", "#avaliacao");
      await cta.evaluate((element: HTMLAnchorElement) => element.click());
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveAttribute("data-cta-location", location);
      await expect(page).toHaveURL(/\/seguranca-eletronica(?:\?.*)?$/);
      await expect(page).not.toHaveURL(/\/contato(?:\?.*)?$/);
      await dialog.getByRole("button", { name: "Fechar solicitação" }).click();
      await expect(dialog).toBeHidden();
    }
  });

  test("prewarms only on CTA intent and allows cancel during a slow module download", async ({ page }) => {
    const chunk = /\/(?:assets\/ProjecttFunnel-[^/]+\.js|src\/components\/ProjecttFunnel\.tsx)(?:\?.*)?$/;
    let requestCount = 0;
    let release!: () => void;
    const slowDownload = new Promise<void>((resolve) => { release = resolve; });
    await page.route(chunk, async (route) => {
      ++requestCount;
      await slowDownload;
      await route.continue();
    });
    try {
      await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
      await expect(page.locator("#projectt-campaign.js")).toBeAttached();
      expect(requestCount).toBe(0);
      const opener = page.locator('a[data-cta-location="hero"][data-projectt-open="true"]');
      await opener.focus();
      await expect.poll(() => requestCount).toBe(1);
      await expect(page.locator('[data-projectt-funnel="1"]')).toHaveCount(0);
      await opener.press("Enter");
      const notice = page.locator('[data-projectt-funnel-notice="1"]');
      await expect(notice.getByRole("status")).toContainText("Preparando sua avaliação");
      // A fresh visitor has not made a consent decision. The pending notice
      // remains operable above the non-modal consent banner without hiding it.
      const cookies = page.getByRole("dialog", { name: "Aviso de privacidade e cookies" });
      await expect(cookies).toBeVisible();
      await expect.poll(async () => {
        const [noticeBox, cookieBox] = await Promise.all([notice.boundingBox(), cookies.boundingBox()]);
        return Boolean(noticeBox && cookieBox && noticeBox.y + noticeBox.height <= cookieBox.y);
      }).toBe(true);
      await notice.getByRole("button", { name: "Fechar aviso" }).click();
      await expect(cookies).toBeVisible();
      await expect(notice).toHaveCount(0);
      await expect(opener).toBeFocused();
      const response = page.waitForResponse(chunk);
      release();
      expect((await response).ok()).toBe(true);
      await expect(page.locator('[data-projectt-funnel="1"]')).toHaveCount(0);
      await opener.press("Enter");
      const dialog = page.locator('[data-projectt-funnel="1"]');
      await expect(dialog.getByRole("heading", { name: "Qual é o seu empreendimento?" })).toBeVisible();
      expect(requestCount).toBe(1);
      await expect(page).toHaveURL(/\/seguranca-eletronica\?utm_source=qa&utm_medium=qa$/);
      await dialog.getByRole("button", { name: "Fechar solicitação" }).click();
    } finally {
      release();
    }
  });

  test("a failed funnel chunk keeps the campaign available, including the recovery action", async ({ page }) => {
    let aborted = 0;
    const preloadEvents: Array<{ message: string; prevented: boolean }> = [];
    // Observe real browser-generated Vite payload and cancellation result,
    // independently of implementation and before the root is registered.
    await page.exposeFunction("recordProjecttPreloadFailure", (message: string, prevented: boolean) => {
      preloadEvents.push({ message, prevented });
    });
    await page.addInitScript(() => {
      window.addEventListener("vite:preloadError", event => {
        const payload = (event as Event & { payload?: unknown }).payload;
        const message = payload instanceof Error ? payload.message : String(payload);
        setTimeout(() => {
          void (window as unknown as { recordProjecttPreloadFailure: (message: string, prevented: boolean) => Promise<void> }).recordProjecttPreloadFailure(message, event.defaultPrevented);
        }, 0);
      });
    });
    await page.route(/\/(?:assets\/ProjecttFunnel-[^/]+\.js|src\/components\/ProjecttFunnel\.tsx)(?:\?.*)?$/, (route) => {
      aborted += 1;
      return route.abort();
    });
    await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#projectt-campaign.js")).toBeAttached();
    // Wait for the global client initialization signal as well as the route.
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
    const documentOrigin = await page.evaluate(() => performance.timeOrigin);
    const opener = page.locator('a[data-cta-location="hero"][data-projectt-open="true"]');
    await opener.evaluate((element: HTMLAnchorElement) => element.click());
    const notice = page.locator('[data-projectt-funnel-notice="1"]');
    await expect.poll(() => aborted).toBeGreaterThan(0);
    await expect.poll(() => preloadEvents.some(event =>
      /\/assets\/ProjecttFunnel-[^/\s]+\.js(?:\?|$)|\/src\/components\/ProjecttFunnel\.tsx(?:\?|$)/.test(event.message) && !event.prevented,
    )).toBe(true);
    await expect(notice.getByRole("alert")).toContainText("Nenhuma solicitação foi enviada");
    await expect(notice.getByRole("button", { name: "Recarregar página" })).toBeVisible();
    await expect(page.locator("#projectt-campaign h1")).toBeVisible();
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(documentOrigin);
    await notice.getByRole("button", { name: "Fechar aviso" }).click();
    await expect(notice).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect(page.locator('[data-projectt-funnel="1"]')).toHaveCount(0);
    await expect(page).toHaveURL(/\/seguranca-eletronica\?utm_source=qa&utm_medium=qa$/);
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(documentOrigin);
  });

  test.describe("SSR without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("preserves the native CTA and official no-JavaScript support link", async ({ page }) => {
      await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
      await expect(page.locator("#projectt-campaign h1")).toBeVisible();
      const fallback = page.getByRole("link", { name: "canal oficial de atendimento" });
      await expect(fallback).toBeVisible();
      await expect(fallback).toHaveAttribute("href", "/contato");
      const opener = page.locator('a[data-cta-location="hero"][data-projectt-open="true"]');
      await expect(opener).toHaveAttribute("href", "#avaliacao");
      await expect(page.locator("#avaliacao")).toBeAttached();
      await expect(page.locator('[data-projectt-funnel-notice="1"], [data-projectt-funnel="1"]')).toHaveCount(0);
    });
  });

  test("keeps reveal content visible when reduced motion is requested", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector("#projectt-campaign")?.classList.contains("js"));
    await expect(page.locator("#projectt-campaign .reveal").first()).toHaveClass(/seen/);
  });
});

// The Playwright Linux image may ship Chromium without the H.264 decoder.
async function expectPlayback(dialog: Locator) {
  const video = dialog.locator("video");
  const supportsAvc = await video.evaluate((v) =>
    v.canPlayType('video/mp4; codecs="avc1.42E01E"'),
  );
  if (!supportsAvc) {
    await expect.poll(() => video.evaluate((v) => v.error?.code)).toBe(4);
    await expect(dialog.getByRole("status")).toContainText("Não foi possível");
    await expect(dialog.locator("[data-fallback]")).toBeVisible();
    await expect(
      dialog.getByRole("button", { name: "Tentar novamente" }),
    ).toBeVisible();
    return;
  }
  await expect
    .poll(() => video.evaluate((v) => v.currentTime))
    .toBeGreaterThan(0);
  await expect(dialog.getByRole("status")).toBeEmpty();
}

for (const width of [1440, 768, 390]) {
  test.describe(`PROJECTT players at ${width}px`, () => {
    test.use({ viewport: { width, height: 844 } });
    test.beforeEach(async ({ page }) => {
      await page.goto("/seguranca-eletronica?utm_source=qa&utm_medium=qa", {
        waitUntil: "domcontentloaded",
      });
      await expect(page.locator("#projectt-campaign.js")).toBeAttached({
        timeout: 30000,
      });
    });

    test("plays both clips from all three buttons and restores focus and scroll", async ({ page }) => {
      for (const [name, id] of [
        ["Assistir demonstração", "#media"],
        ["Ver animação de produto", "#product-motion"],
        ["Reproduzir trecho da apresentação", "#media"],
      ]) {
        const trigger = page.getByRole("button", { name });
        await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
        await expect(trigger).toHaveAttribute("aria-controls", id.slice(1));
        const dialog = page.locator(id);
        const video = dialog.locator("video");
        await trigger.evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" }),
        );
        const atClick = trigger.evaluate(
          (el) =>
            new Promise<number>((resolve) => {
              el.addEventListener("click", () => resolve(scrollY), {
                once: true,
              });
            }),
        );
        await trigger.click();
        await expect(dialog).toBeVisible();
        await expectPlayback(dialog);
        if (id === "#media") await page.keyboard.press("Escape");
        else await dialog.getByRole("button", { name: "Fechar vídeo" }).click();
        await expect(dialog).toBeHidden();
        await expect(video).toHaveJSProperty("paused", true);
        await expect(trigger).toBeFocused();
        expect(await page.evaluate(() => scrollY)).toBe(await atClick);
      }
    });

    for (const [id, label, file] of [
      ["#media", "Assistir demonstração", "projectt-presentation.mp4"],
      [
        "#product-motion",
        "Ver animação de produto",
        "projectt-product-motion.mp4",
      ],
    ]) {
      test(`shows a poster and retries after a failed ${file}`, async ({
        page,
      }) => {
        await page.route(`**/${file}`, (route) => route.abort(), { times: 1 });
        await page.getByRole("button", { name: label }).click();
        const dialog = page.locator(id);
        await expect(dialog.getByRole("status")).toContainText(
          "Não foi possível",
        );
        const poster = dialog.locator("[data-fallback]");
        await expect(poster).toBeVisible();
        await expect(poster).toHaveJSProperty("naturalWidth", 848);
        const [response] = await Promise.all([
          page.waitForResponse(`**/${file}`),
          dialog.getByRole("button", { name: "Tentar novamente" }).click(),
        ]);
        expect(response.ok()).toBe(true);
        expect(response.headers()["content-type"]).toContain("video/mp4");
        await expectPlayback(dialog);
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
      });
    }
  });
}
