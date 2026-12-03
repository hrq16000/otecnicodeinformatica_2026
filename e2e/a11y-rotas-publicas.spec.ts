import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Gate de acessibilidade das rotas públicas de maior tráfego orgânico.
 * Fail-closed: qualquer violação axe séria/crítica reprova o deploy.
 * Cobre também operabilidade por teclado (foco visível e navegação por Tab).
 */
const ROTAS_PUBLICAS = [
  "/",
  "/problemas",
  "/problemas/computador-lento",
  "/problemas/tela-azul",
  "/problemas/wifi-instavel",
  "/empresas",
  "/servicos",
  "/como-funciona",
  // Fase 3 — biblioteca técnica (glossário + ferramentas)
  "/glossario",
  "/glossario/bsod",
  "/ferramentas",
  "/ferramentas/checklist-computador-lento",
] as const;

test.describe("Acessibilidade — rotas públicas", () => {
  for (const rota of ROTAS_PUBLICAS) {
    test(`sem violações axe sérias/críticas em ${rota}`, async ({ page }) => {
      await page.goto(rota);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      const graves = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(graves.map((v) => `${rota} → ${v.id}: ${v.nodes.length} nó(s)`)).toEqual([]);
    });
  }

  test("cartões de serviço em /como-funciona têm contraste estável desde a primeira pintura", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/como-funciona", { waitUntil: "domcontentloaded" });
    const card = page.getByRole("link", { name: /Montagem de PC.*PCs personalizados/i });
    await expect(card).toBeVisible();
    await expect(card).toHaveCSS("opacity", "1");
    await expect(card).toHaveCSS("animation-name", "none");
    await card.scrollIntoViewIfNeeded();
    await card.focus();
    await expect(card).toBeFocused();
    const results = await new AxeBuilder({ page }).include('a[href$="montagem-pc"]').withRules(["color-contrast"]).analyze();
    expect(results.violations).toEqual([]);
    if (await page.evaluate(() => matchMedia("(hover: hover) and (pointer: fine)").matches)) {
      await card.hover();
      const hover = await new AxeBuilder({ page }).include('a[href$="montagem-pc"]').withRules(["color-contrast"]).analyze();
      expect(hover.violations).toEqual([]);
    }
  });

  test("hub /problemas tem H1 único e landmark main único", async ({ page }) => {
    await page.goto("/problemas");
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
  });

  // Regressão F4: os templates serviço × bairro/cidade não podem entregar
  // conteúdo editorial fora do landmark main, nem depender de hidratação.
  for (const rota of ["/servicos/formatacao-computador/cic", "/servicos/atendimento-remoto/curitiba"]) {
    test(`landmark editorial SSR único em ${rota}`, async ({ request, page }) => {
      const response = await request.get(rota);
      expect(response.ok()).toBeTruthy();
      const html = await response.text();
      expect(html.match(/<main\b/gi)).toHaveLength(1);
      expect(html).toMatch(/<main\b[^>]*>[\s\S]*?<h1\b[\s\S]*?<\/main>/i);
      for (const width of [390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(rota, { waitUntil: "domcontentloaded" });
        await expect(page.getByRole("main")).toHaveCount(1);
        await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
      }
    });
  }

  test("primeiro elemento focável do hub recebe foco visível via teclado", async ({ page }) => {
    await page.goto("/problemas");
    await page.keyboard.press("Tab");
    const focado = page.locator(":focus");
    await expect(focado).toHaveCount(1);
    const estilo = await focado.evaluate((el) => {
      const s = getComputedStyle(el);
      return `${s.outlineStyle}|${s.outlineWidth}|${s.boxShadow}`;
    });
    expect(estilo).not.toBe("none|0px|none");
  });
});
