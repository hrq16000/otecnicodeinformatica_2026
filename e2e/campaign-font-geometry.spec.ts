import { mkdir } from "node:fs/promises";
import { test, expect } from "@playwright/test";

const campaignPath =
  "/oferta-suporte-curitiba?campanha=notebook&utm_source=qa&utm_medium=ci&utm_campaign=r20_f4_font_geometry";

for (const width of [390, 768, 1440]) {
  test(`campaign fallback geometry survives delayed fonts at ${width}px`, async ({
    page,
  }) => {
    const height = width === 768 ? 900 : width === 1440 ? 1000 : 844;
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      (window as Window & { __fontCls?: number }).__fontCls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[]) {
          if (!entry.hadRecentInput) {
            (window as Window & { __fontCls?: number }).__fontCls! +=
              entry.value;
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    let releaseFonts!: () => void;
    const fontGate = new Promise<void>((resolve) => {
      releaseFonts = resolve;
    });
    await page.route("**/fonts/*.woff2", async (route) => {
      await fontGate;
      await route.continue();
    });

    const response = await page.goto(campaignPath, {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status()).toBe(200);
    const hero = page.locator(".oti-campaign-hero");
    const radar = page.locator(".oti-campaign-radar");
    await expect(hero.locator("h1")).toBeVisible();
    await expect(page.locator("[data-consent-banner-shell]")).toBeVisible();

    const geometry = async () =>
      page.evaluate(() => {
        const rect = (selector: string) => {
          const element = document.querySelector(selector);
          if (!element) throw new Error(`Missing ${selector}`);
          const r = element.getBoundingClientRect();
          return { x: r.x, y: r.y, width: r.width, height: r.height };
        };
        return {
          hero: rect(".oti-campaign-hero"),
          radar: rect(".oti-campaign-radar"),
        };
      });

    const before = await geometry();
    expect(await page.evaluate(() => document.fonts.status)).toBe("loading");
    releaseFonts();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const after = await geometry();
    const cls = await page.evaluate(
      () => (window as Window & { __fontCls?: number }).__fontCls ?? 0,
    );

    for (const key of ["hero", "radar"] as const) {
      for (const dimension of ["x", "y", "width", "height"] as const) {
        expect(
          Math.abs(after[key][dimension] - before[key][dimension]),
          `${key}.${dimension} moved at ${width}px after fonts loaded`,
        ).toBeLessThanOrEqual(0.5);
      }
    }
    expect(cls, `font swap CLS at ${width}px`).toBeLessThanOrEqual(0.02);
    expect(
      await page.evaluate(
        () => matchMedia("(prefers-reduced-motion: reduce)").matches,
      ),
    ).toBe(true);

    const out = "test-results/r20-f4-737";
    await mkdir(out, { recursive: true });
    await page.screenshot({
      path: `${out}/campaign-${width}.png`,
      fullPage: false,
    });
    console.log(
      `[campaign-font-geometry] ${width}px CLS=${cls}; hero=${before.hero.height}->${after.hero.height}; radarY=${before.radar.y}->${after.radar.y}`,
    );
  });
}
