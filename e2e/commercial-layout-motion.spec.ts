import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SITE_URL } from "./site-env";

// Amostras das famílias, incluindo PageHero com e sem fotografia.
const samples = [
  { path: "/servicos/manutencao-de-notebook", marker: ".commercial-hero" },
  { path: "/tecnico-informatica-araucaria", marker: ".commercial-hero" },
  { path: "/bairros/batel", marker: ".commercial-hero" },
  { path: "/bairros/campina-do-siqueira", marker: ".commercial-hero" },
  { path: "/arrumar-pc/belem", marker: ".commercial-hero--picture" },
  { path: "/atendimento-domicilio", marker: ".commercial-hero" },
  { path: "/oferta-suporte-curitiba", marker: ".commercial-chapter--center" },
] as const;
const qa = (path: string) => `${path}?utm_source=qa&utm_medium=e2e&utm_campaign=motion-f4`;

for (const sample of samples) {
  for (const width of [390, 768, 1440]) {
    test(`${sample.path} — ${width}px, composição estável e reduced motion`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      const response = await page.goto(qa(sample.path), { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator(sample.marker)).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}${sample.path}`);
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        unsafe: [...document.querySelectorAll(".commercial-hero, .commercial-chapter, .commercial-photo-frame, .commercial-editorial-arrow")]
          .flatMap((node) => [getComputedStyle(node), getComputedStyle(node, "::before"), getComputedStyle(node, "::after")])
          .some((style) => style.animationName !== "none" || style.transitionDuration.split(",").some((s) => parseFloat(s) > 0.01)),
      }));
      expect(result.overflow).toBe(false);
      expect(result.unsafe).toBe(false);
      // Conteúdo/CTAs nunca desaparecem nem são deslocados pelos efeitos novos.
      await expect(page.locator("main")).toBeVisible();
      if (sample.path === "/oferta-suporte-curitiba") {
        await expect(page.locator('[data-cta-location^="oferta_suporte_curitiba_"][data-wa-funnel="required"]').first()).toBeVisible();
      }
    });
  }

  test(`${sample.path} — SSR com JS desligado preserva título, canonical e JSON-LD`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    try {
      const page = await context.newPage();
      const response = await page.goto(new URL(qa(sample.path), baseURL).href);
      expect(response?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toBeVisible();
      await expect(page.locator(sample.marker)).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE_URL}${sample.path}`);
      const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(schemas.length).toBeGreaterThan(0);
      schemas.forEach((schema) => expect(() => JSON.parse(schema)).not.toThrow());
      expect(await page.locator("main a[href]").count()).toBeGreaterThan(0);
    } finally { await context.close(); }
  });

  test(`${sample.path} — axe-core mobile`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "axe mobile executado em Chromium; matriz visual em todos os motores");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(qa(sample.path), { waitUntil: "domcontentloaded" });
    await expect(page.locator(sample.marker)).toHaveCount(1);
    const report = await new AxeBuilder({ page }).include("main").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(report.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) }))).toEqual([]);
  });
}

test("seta editorial responde só a hover fino, sem mover o link", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(qa("/tecnico-informatica-araucaria"));
  const arrow = page.locator("a.group .commercial-editorial-arrow").first();
  const link = arrow.locator("xpath=ancestor::a");
  await link.scrollIntoViewIfNeeded();
  const before = await link.boundingBox();
  await link.hover();
  // Firefox headless can report hover:none/pointer:none even with a desktop
  // viewport. Validate the actual media capabilities rather than the viewport.
  const supportsFineHover = await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches);
  const transform = () => arrow.evaluate((el) => getComputedStyle(el).transform);
  if (supportsFineHover) {
    await expect.poll(transform).not.toBe("none");
  } else {
    await expect.poll(transform).toBe("none");
  }
  expect(await link.boundingBox()).toEqual(before);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(transform).toBe("none");
});
