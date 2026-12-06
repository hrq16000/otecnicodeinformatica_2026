import { expect, test } from "@playwright/test";

// Regression of late local-font swap observed in the real R12 SSR build.
// No replaced HTML, synthetic layout, relaxed limit or skipped visual gate.
for (const width of [360, 390, 768]) {
  test(`blog: stable masthead with delayed local fonts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.addInitScript(() => {
      const qa = window as unknown as { __blogFontCls: number };
      qa.__blogFontCls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          hadRecentInput: boolean;
          value: number;
        })[]) {
          if (!entry.hadRecentInput) qa.__blogFontCls += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    let releaseFonts!: () => void;
    const delayedFonts = new Promise<void>((resolve) => { releaseFonts = resolve; });
    const requested = new Set<string>();
    await page.route(/\/fonts\/(?:figtree|outfit)-var\.woff2(?:\?.*)?$/, async (route) => {
      requested.add(new URL(route.request().url()).pathname);
      await delayedFonts;
      await route.continue();
    });
    const masthead = page.locator(".f5-blog-masthead");
    const title = masthead.locator("h1");
    let before: { titleHeight: number; mastheadHeight: number } | undefined;
    const geometry = () => masthead.evaluate((el) => ({
      titleHeight: el.querySelector("h1")!.getBoundingClientRect().height,
      mastheadHeight: el.getBoundingClientRect().height,
    }));
    try {
      await page.goto("/blog?utm_source=qa&utm_medium=e2e&utm_campaign=font_geometry_r12", { waitUntil: "commit" });
      await expect(title).toBeVisible();
      await expect.poll(() => requested.size).toBe(2);
      // Let the browser's brief font block period expire so fallback text is
      // painted while both *real* font requests remain outstanding.
      await page.waitForTimeout(200);
      expect(await page.evaluate(() => document.fonts.check("700 30px Outfit"))).toBe(false);
      before = await geometry();
    } finally {
      releaseFonts();
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) => requestAnimationFrame(() =>
        requestAnimationFrame(() => resolve())));
    });
    expect(await page.evaluate(() =>
      document.fonts.check("700 30px Outfit") && document.fonts.check("400 16px Figtree"),
    )).toBe(true);
    const after = await geometry();
    expect(before).toBeDefined();
    expect(Math.abs(after.titleHeight - before!.titleHeight)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.mastheadHeight - before!.mastheadHeight)).toBeLessThanOrEqual(1);
    const cls = await page.evaluate(() =>
      (window as unknown as { __blogFontCls: number }).__blogFontCls,
    );
    expect(cls).toBeLessThanOrEqual(0.02);
  });
}
