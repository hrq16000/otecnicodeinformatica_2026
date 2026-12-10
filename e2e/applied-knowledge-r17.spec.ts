import { expect, test } from "@playwright/test";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:8080";
const owners = [
  { slug: "notebook-nao-liga", photo: true },
  { slug: "computador-lento", photo: true },
  { slug: "wifi-instavel", photo: true },
  { slug: "impressora-nao-imprime", photo: false },
];

for (const owner of owners) {
  test(`Conhecimento aplicado SSR: ${owner.slug}`, async ({ request }) => {
    const response = await request.get(`${BASE}/problemas/${owner.slug}`, {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(200);
    const html = (await response.text()).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
    const block = html.match(
      /<section\b[^>]*aria-labelledby="conhecimento-aplicado"[^>]*>[\s\S]*?<\/section>/,
    )?.[0];
    expect(block).toBeTruthy();
    expect(block).toContain("Quando parar:");
    expect(block).toContain("O que o resultado significa:");
    expect(block).toContain("Referência técnica:");
    expect(block).toContain('href="/');
    if (owner.photo) {
      expect(block).toContain("Foto:");
      expect(block).toContain("creativecommons.org");
      expect(block).toContain('width="1200"');
      expect(block).toContain('height="630"');
    } else {
      expect(block).not.toContain("<img");
    }
  });

  for (const width of [390, 768, 1440]) {
    test(`Conhecimento aplicado visual: ${owner.slug} ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${BASE}/problemas/${owner.slug}?utm_source=qa&utm_medium=automated_test`);
      const section = page.locator('section[aria-labelledby="conhecimento-aplicado"]');
      await expect(section).toBeVisible();
      if (owner.photo) {
        const image = section.locator("img");
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((node) => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
        const aspect = await image.evaluate((node) => {
          const img = node as HTMLImageElement;
          return img.naturalWidth / img.naturalHeight;
        });
        expect(Math.abs(aspect - 1200 / 630)).toBeLessThan(0.02);
      }
      await section.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      await section.screenshot({ path: testInfo.outputPath("conhecimento-aplicado.png"), animations: "disabled" });
    });
  }
}
