import { test, expect } from "@playwright/test";

const ROUTE = "/assistencia-eletrodomesticos-inteligentes-curitiba";
const UTM_QS =
  "?utm_source=ci&utm_medium=cpc&utm_campaign=smart_home_funnel_e2e&gclid=CI_GCLID_777";
const ENTRIES = [
  "eletrodomesticos_inteligentes_hero",
  "eletrodomesticos_inteligentes_hero_agendar",
  "eletrodomesticos_inteligentes_final",
  "eletrodomesticos_inteligentes_final_agendar",
];

for (const width of [390, 768, 1440]) {
  for (const location of ENTRIES) {
    test(`${location} abre triagem contextual e permanece na rota (${width}px)`, async ({
      page,
      context,
      request,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await context.route(
        /^https?:\/\/(?!localhost(?::|\/)|127\.0\.0\.1(?::|\/))/,
        (route) => route.abort(),
      );

      const response = await request.get(ROUTE + UTM_QS);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`data-cta-location="${location}"`);
      expect(html).toContain('data-wa-funnel="required"');
      expect(html).toContain("Eletrodomésticos inteligentes em Curitiba");

      await page.goto(ROUTE + UTM_QS);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible().catch(() => false)) await reject.click();

      const cta = page.locator(`a[data-cta-location="${location}"]`);
      await expect(cta).toHaveAttribute(
        "data-wa-message",
        /eletrodomésticos inteligentes/i,
      );
      const origin = page.url();
      await cta.click();

      await expect(
        page.locator('[role="dialog"][data-triage="1"]'),
      ).toBeVisible();
      await expect(
        page.locator('[data-entry-surface="commercial"] textarea'),
      ).toBeEnabled();
      expect(page.url()).toBe(origin);
      await expect(cta).not.toHaveAttribute("data-ai-entry-city", /.+/);
    });
  }
}
