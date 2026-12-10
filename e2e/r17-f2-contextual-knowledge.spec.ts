import { expect, test } from "@playwright/test";
import { SITE_URL } from "./site-env";

const cases = [
  ["/equipamentos/notebook", "decisao-upgrade-notebook", "/problemas/computador-nao-da-imagem"],
  ["/problemas/computador-lento", "medicao-lentidao-sem-formatar", "/ferramentas/ssd-ou-ram"],
  ["/problemas/wifi-instavel", "mapa-causa-wifi", "/glossario/dns"],
  ["/problemas/impressora-nao-imprime", "comunicacao-impressora-condicao-rede", "/ferramentas/roteiro-wifi-instavel"],
] as const;

test.describe("R17 contextual knowledge without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const [origin, id, destination] of cases) {
    test(origin, async ({ page }) => {
      const response = await page.goto(origin + "?utm_source=qa&utm_medium=e2e");
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toHaveCount(1);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + origin);
      const section = page.locator('main section[aria-labelledby="' + id + '"]');
      await expect(section).toHaveCount(1);
      const inline = section.locator('p a[href="' + destination + '"]');
      await expect(inline).toHaveCount(1);
      await expect(inline).toBeVisible();
      await expect(inline).not.toHaveText("");
      await expect(inline.locator("a")).toHaveCount(0);
    });
  }
});
