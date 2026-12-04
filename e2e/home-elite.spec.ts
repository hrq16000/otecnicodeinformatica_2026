import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const qa = "/?utm_source=qa&utm_medium=e2e&utm_campaign=home_elite";

for (const width of [390, 768, 1440]) {
  test(`Home Elite: conteúdo e responsividade em ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const response = await page.goto(qa);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveText(
      "Não condene seu equipamento antes de um diagnóstico.",
    );
    await expect(page.locator("#diagnostico-ia textarea")).toBeVisible();
    for (const id of [
      "equipamentos",
      "valores-home",
      "coleta-home",
      "empresas-home",
      "faq",
    ]) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const cta = page.locator('[data-cta-location="home_elite_topbar"]');
    await expect(cta).toHaveAttribute("data-wa-funnel", "required");
    await cta.focus();
    await expect(cta).toBeFocused();
    expect(
      await cta.evaluate((el) => getComputedStyle(el).outlineStyle),
    ).not.toBe("none");
    await expect(page.locator("#equipamentos .elite-card")).toHaveCount(6);
    await expect(page.locator("#valores-home .elite-card")).toHaveCount(3);
    if (width === 390) {
      const results = await new AxeBuilder({ page })
        .include(".home-elite-main")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      expect(
        results.violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
      ).toEqual([]);
    }
  });
}

test("Home Elite: IA, preços e FAQ estão presentes sem JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const response = await page.goto(qa);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toBeVisible();
    await expect(page.locator("#diagnostico-ia")).toBeVisible();
    await expect(page.locator("#valores-home")).toBeVisible();
    await expect(page.locator("#faq details").first()).toBeVisible();
    await page.locator("#faq details").nth(1).locator("summary").click();
    await expect(page.locator("#faq details").nth(1)).toHaveAttribute(
      "open",
      "",
    );
    const schemas = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    expect(schemas.join(" ")).toContain("OfferCatalog");
    expect(schemas.join(" ")).toContain("FAQPage");
  } finally {
    await context.close();
  }
});
