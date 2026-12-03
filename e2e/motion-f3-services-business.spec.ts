import { test, expect, type Page } from "@playwright/test";
import axe from "axe-core";

const QA = "?utm_source=qa&utm_medium=e2e&utm_campaign=motion_f3";
const widths = [390, 768, 1440] as const;

// Scope to the editorial main; the global axe suite remains unchanged.
async function expectEditorialA11y(page: Page, selector: string) {
  await page.addScriptTag({ content: axe.source });
  const results = await page.evaluate(async (scope) => {
    const engine = (window as unknown as { axe: typeof axe }).axe;
    return engine.run(scope, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] } });
  }, selector);
  expect(results.violations.filter(v => v.impact === "serious" || v.impact === "critical").map(v => v.id)).toEqual([]);
}

for (const width of widths) {
  test(`F3: serviços / catálogo estável e operável a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/servicos" + QA);
    await expect(page.locator("html")).toHaveAttribute("data-oti-motion", "static");
    const main = page.locator("main.f3-servicos");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    const cards = main.locator("[data-service-id]");
    await expect(cards).toHaveCount(14);
    const filter = main.getByLabel("Filtrar por categoria");
    await expect(filter).toBeVisible();
    await filter.selectOption("hardware");
    await expect(cards).toHaveCount(5);
    await filter.selectOption("");
    await expect(cards).toHaveCount(14);
    const first = cards.first();
    await first.focus();
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute("href", /^\/servicos\//);
    const search = main.getByLabel("Buscar nas perguntas frequentes");
    await search.fill("ransomware");
    await expect(main.locator('[data-faq-id="wifi"]')).toBeHidden();
    const summary = main.locator('[data-faq-id="ransomware"] summary');
    await summary.focus();
    await summary.press("Enter");
    await expect(main.locator('[data-faq-id="ransomware"]')).toHaveAttribute("open", "");
    for (const location of ["servicos_hub_hero", "servicos_hub_final"]) {
      const cta = main.locator(`[data-cta-location="${location}"]`);
      await expect(cta).toHaveAttribute("data-wa-funnel", "required");
      await expect(cta).toHaveAttribute("data-wa-message", /triagem/i);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });

  test(`F3: empresas / cenários estáveis e formulário intacto a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/empresas" + QA);
    await expect(page.locator("html")).toHaveAttribute("data-oti-motion", "enabled");
    const main = page.locator("main.f3-empresas");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    const cards = main.locator(".f3-scenario");
    await expect(cards).toHaveCount(5);
    await cards.last().scrollIntoViewIfNeeded();
    const dimensions = await cards.evaluateAll(elements => elements.map(el => {
      const r = el.getBoundingClientRect();
      return [r.width, r.height];
    }));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => main.locator(".f3-scenario-reveal").evaluateAll(elements =>
      elements.every(el => {
        const style = getComputedStyle(el);
        return style.opacity === "1" && style.transform === "none" && style.filter === "none";
      }))).toBe(true);
    expect(await cards.evaluateAll(elements => elements.map(el => {
      const r = el.getBoundingClientRect();
      return [r.width, r.height];
    }))).toEqual(dimensions);
    const form = main.locator("#solicitar form");
    await expect(form.getByLabel("Empresa", { exact: true })).toBeVisible();
    await expect(form.getByLabel("Responsável")).toBeVisible();
    await expect(form.getByLabel("WhatsApp para contato")).toBeVisible();
    const priority = form.getByRole("button", { name: "Pode ser nesta semana" });
    await priority.focus();
    await priority.press("Enter");
    await expect(priority).toHaveAttribute("aria-pressed", "true");
    await expect(form.getByRole("button", { name: "Enviar cenário da empresa" })).toBeVisible();
    // Deliberadamente não preencher dados pessoais, enviar formulário ou abrir WhatsApp.
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  });
  for (const route of ["servicos", "empresas"]) {
    test(`F3: axe editorial /${route} a ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/" + route + QA);
      await expect(page.locator("main.f3-" + route).getByRole("heading", { level: 1 })).toBeVisible();
      await expectEditorialA11y(page, "main.f3-" + route);
    });
  }
}

test("F3: ambas as páginas entregam conteúdo editorial SSR sem JS", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(new URL("/servicos" + QA, baseURL).href);
    await expect(page.locator("main.f3-servicos [data-service-id]")).toHaveCount(14);
    await expect(page.locator("main.f3-servicos [data-faq-id]")).toHaveCount(12);
    await expect(page.locator('[data-cta-location="servicos_hub_hero"]')).toHaveAttribute("href", /^https:\/\/wa\.me\//);
    await page.goto(new URL("/empresas" + QA, baseURL).href);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/i);
    await expect(page.locator("main.f3-empresas .f3-scenario")).toHaveCount(5);
    await expect(page.locator("main.f3-empresas #solicitar form")).toBeVisible();
  } finally {
    await context.close();
  }
});
