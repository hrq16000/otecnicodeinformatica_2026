import { test, expect, type BrowserContext, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const path = "/servicos/pc-gamer";
const widths = [390, 768, 1440] as const;
const hero = ".gmx-hero";
const routeOrigin = "https://otecnicodeinformatica.com.br";
const socialAsset = "/social/pc-gamer-r6.e55e5130.png";

async function restrictToReadOnlyLocal(context: BrowserContext, url: URL, external: { whatsapp: number }) {
  await context.route("**/*", (route) => {
    const destination = new URL(route.request().url());
    if (/^(?:www\.|api\.|web\.)?(?:wa\.me|whatsapp\.com)$/i.test(destination.hostname)) {
      external.whatsapp++;
      return route.abort();
    }
    return destination.origin === url.origin && ["GET", "HEAD"].includes(route.request().method())
      ? route.continue()
      : route.abort();
  });
}

async function settled(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
}

async function noOverflow(page: Page) {
  const width = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(width.scrollWidth, "overflow horizontal").toBeLessThanOrEqual(width.clientWidth + 1);
}

test.describe("OTI Gamer R6 — homologação focal visual e funcional", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "Evidência focal de viewport gerada em Chromium; matriz geral segue intacta.");

  for (const width of widths) {
    test(`Gamer ${width}px: SSR, três cenas, fallback e triagem sem envio`, async ({ page, context, browser, baseURL, request }, testInfo) => {
      test.skip(testInfo.project.name !== "chromium", "A captura focal não duplica o projeto mobile; cada largura é explícita.");
      test.setTimeout(75_000);
      const height = width === 390 ? 844 : 900;
      const url = new URL(path, baseURL);
      const sent = { whatsapp: 0 };
      const capture = async (scene: string) => {
        const filename = `gamer-${width}-${scene}.jpg`;
        const shot = testInfo.outputPath(filename);
        await page.screenshot({ path: shot, type: "jpeg", quality: 78 });
        await testInfo.attach(filename, { path: shot, contentType: "image/jpeg" });
      };
      const ssrContext = await browser.newContext({
        viewport: { width, height },
        javaScriptEnabled: false,
        reducedMotion: "reduce",
      });
      try {
        await restrictToReadOnlyLocal(ssrContext, url, sent);
        const ssr = await ssrContext.newPage();
        expect((await ssr.goto(url.href, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
        await expect(ssr.getByRole("heading", { level: 1 })).toHaveCount(1);
        await expect(ssr.getByRole("heading", { level: 1 })).toContainText("PC Gamer em Curitiba");
        await expect(ssr.locator(".gmx-price")).toContainText(/R\$\s*389/);
        await expect(ssr.locator(".gmx-track")).toHaveCount(5);
        await expect(ssr.locator("#faq h3")).not.toHaveCount(0);
        const guide = ssr.locator(".gmx-static-guide");
        await expect(guide.locator("article")).toHaveCount(6);
        await guide.locator("summary").click();
        await expect(guide.locator("article").first()).toBeVisible();
        await expect(ssr.locator("link[rel='canonical']")).toHaveAttribute("href", routeOrigin + path);
        const robots = (await ssr.locator("meta[name='robots']").getAttribute("content") ?? "").split(",").map((value) => value.trim().toLowerCase());
        expect(robots).toContain("index");
        expect(robots).toContain("follow");
        expect(robots).not.toContain("noindex");
        expect((await ssr.locator("meta[name='description']").getAttribute("content"))?.length).toBeLessThanOrEqual(165);
        for (const selector of ["meta[property='og:image']", "meta[name='twitter:image']"]) {
          const imageUrl = await ssr.locator(selector).getAttribute("content");
          expect(new URL(imageUrl ?? "", routeOrigin).pathname).toBe(socialAsset);
        }
        const schemas = await ssr.locator('script[type="application/ld+json"]').allTextContents();
        expect(schemas.join("\n")).toContain('"FAQPage"');
        expect(schemas.join("\n")).toContain('"Service"');
        expect(schemas.join("\n")).toContain(socialAsset);
        await noOverflow(ssr);
      } finally {
        await ssrContext.close();
      }

      await page.setViewportSize({ width, height });
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await restrictToReadOnlyLocal(context, url, sent);
      await page.addInitScript(() => localStorage.setItem("lgpd_consent_v1", "denied"));
      expect((await page.goto(url.href, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const cookie = page.getByRole("button", { name: /^Recusar$/i });
      if (await cookie.isVisible().catch(() => false)) await cookie.click();
      const heroImage = page.locator(".gmx-panorama img");
      await expect(heroImage).toBeVisible();
      await heroImage.evaluate((img: HTMLImageElement) => img.decode());
      const selectedHero = await heroImage.evaluate((img: HTMLImageElement) => new URL(img.currentSrc).pathname);
      expect(selectedHero).toBe(width <= 600 ? "/fotos/cinematic-gamer/hero-mobile.webp" : "/fotos/cinematic-gamer/hero.webp");
      const social = await request.get(new URL(socialAsset, url).href);
      expect(social.status()).toBe(200);
      expect(social.headers()["content-type"]).toContain("image/png");
      await settled(page);
      await noOverflow(page);
      await expect(page.locator(hero + " h1")).toBeInViewport();
      const heroAction = page.locator(hero + ' a[data-wa-funnel="required"]');
      await expect(heroAction).toBeInViewport({ ratio: 0.5 });
      await expect(heroImage).toBeInViewport({ ratio: 0.25 });
      await capture("01-hero");

      const labHeading = page.locator("#gmx-lab-title");
      await labHeading.scrollIntoViewIfNeeded();
      await settled(page);
      await expect(labHeading).toBeInViewport();
      await noOverflow(page);
      await capture("02-laboratorio");
      const socketMacro = page.locator('.gmx-detail-photo img[src$="socket-macro.webp"]');
      await socketMacro.scrollIntoViewIfNeeded();
      await socketMacro.evaluate((img: HTMLImageElement) => img.decode());

      const thermalHeading = page.locator("#gmx-thermal-title");
      await thermalHeading.scrollIntoViewIfNeeded();
      await settled(page);
      await expect(thermalHeading).toBeInViewport();
      await noOverflow(page);
      await capture("03-termica");
      const gpuThermal = page.locator('.gmx-detail-photo img[src$="gpu-thermal.webp"]');
      await gpuThermal.scrollIntoViewIfNeeded();
      await gpuThermal.evaluate((img: HTMLImageElement) => img.decode());
      const thermalPhoto = page.locator('.gmx-detail-photo img[src$="thermal-interface.webp"]');
      await thermalPhoto.scrollIntoViewIfNeeded();
      await thermalPhoto.evaluate((img: HTMLImageElement) => img.decode());

      const trackPhotos = ["montagem", "reparo", "upgrade"] as const;
      for (const track of trackPhotos) {
        const image = page.locator("#gmx-" + track + " .gmx-track-photo img");
        await expect(image).toBeVisible();
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((img: HTMLImageElement) => img.decode());
        await settled(page);
        await noOverflow(page);
        await capture("06-oficio-" + track);
      }

      await page.emulateMedia({ reducedMotion: "reduce" });
      await labHeading.scrollIntoViewIfNeeded();
      await settled(page);
      const animated = await page.locator(".gmx-layer,.gmx-chip i,.gmx-track-photo img,.gmx-gpu-thermal img").evaluateAll((els) =>
        els.filter((el) => getComputedStyle(el).animationName !== "none").length,
      );
      expect(animated, "camadas devem permanecer estáticas com movimento reduzido").toBe(0);
      await expect(page.locator(".gmx-layer-scene")).toBeVisible();
      const radio = page.getByRole("radio", { name: /Pino torto ou encaixe danificado/i });
      await radio.focus();
      await expect(radio).toBeFocused();
      await radio.press("Space");
      await expect(radio).toBeChecked();
      await expect(page.locator(".gmx-lab-result h3")).toHaveText("CPU · socket · placa-mãe");
      const contextual = page.locator('.gmx-lab-result a[data-wa-funnel="required"]');
      await expect(contextual).toHaveAttribute("data-wa-message", /Pino torto ou encaixe danificado/);
      await expect(contextual).toHaveAttribute("data-ai-entry-service", "pc-gamer");
      await contextual.scrollIntoViewIfNeeded();
      await settled(page);
      await capture("04-reduced-motion");
      const accessibility = await new AxeBuilder({ page })
        .include(".gmx-hero")
        .include(".gmx-experience")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      const serious = accessibility.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.length} nó(s)`)).toEqual([]);
      const initial = page.url();
      await contextual.click();
      const dialog = page.locator('[role="dialog"][data-triage="1"]');
      await expect(dialog).toBeVisible({ timeout: 15_000 });
      await expect(dialog.getByRole("radio", { name: /Para mim ou minha residência/i })).toBeVisible();
      expect(page.url()).toBe(initial);
      expect(sent.whatsapp, "WhatsApp jamais deve ser aberto durante o QA").toBe(0);
      await capture("05-triagem");
      // Não preencher, não enviar mensagens nem fazer contatos reais. Toda saída de rede
      // fora de GET/HEAD locais é bloqueada antes da navegação.
    });
  }
});
