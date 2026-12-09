import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { TechnicalQuoteSummary } from "../src/components/commercial/TechnicalQuoteSummary";
import { syntheticQuote } from "./fixtures/technical-quote";

/**
 * Fixture exclusivamente local/interceptada: não depende de uma rota publicada,
 * não importa o funil, não navega ao portal nem toca em dados ou telemetria.
 * Usa a folha de estilos REAL do build para verificar os utilitários e tokens.
 *
 * Execução com build e Chromium instalados:
 * npm run build
 * npx playwright test e2e/technical-quote-summary.spec.ts --project=chromium
 */
function builtStyles() {
  const assets = resolve("dist/client/assets");
  const files = readdirSync(assets).filter((name) =>
    /^styles-.*\.css$/.test(name),
  );
  expect(files, "folha de estilos ativa do build").toHaveLength(1);
  return readFileSync(resolve(assets, files[0]), "utf8");
}

for (const width of [390, 768, 1440]) {
  test(`orçamento técnico isolado — ${width}px, teclado e acessibilidade`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    // Texto longo e não separável verifica o limite dentro de uma futura sheet.
    const quote = {
      ...syntheticQuote,
      service:
        syntheticQuote.service + " " + "IdentificadorSintetico".repeat(8),
    };
    const markup = renderToStaticMarkup(
      createElement(TechnicalQuoteSummary, {
        quote,
        reviewedRevision: null,
        onReviewedRevisionChange: () => {},
        onEdit: () => {},
      }),
    );
    const css = builtStyles();
    const fixture = "https://quote-fixture.invalid";
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== fixture) return route.abort();
      if (url.pathname === "/") {
        return route.fulfill({
          contentType: "text/html; charset=utf-8",
          body: `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fixture sintética de orçamento</title><link rel="stylesheet" href="/styles.css"></head><body><main class="p-4"><h1 class="sr-only">Teste isolado</h1>${markup}</main></body></html>`,
        });
      }
      if (url.pathname === "/styles.css") {
        return route.fulfill({
          contentType: "text/css; charset=utf-8",
          body: css,
        });
      }
      if (
        url.pathname === "/fonts/figtree-var.woff2" ||
        url.pathname === "/fonts/outfit-var.woff2"
      ) {
        return route.fulfill({
          contentType: "font/woff2",
          body: readFileSync(resolve("public", url.pathname.slice(1))),
        });
      }
      return route.abort();
    });

    await page.goto(`${fixture}/?utm_source=qa&utm_medium=synthetic`);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });

    const summary = page.getByRole("region", {
      name: "Revisão do orçamento técnico",
    });
    await expect(summary).toBeVisible();
    await expect(
      summary.getByText("Estimativa", { exact: true }),
    ).toBeVisible();
    await expect(summary.getByText("R$ 123,45 – R$ 678,90")).toBeVisible();
    await expect(summary.getByText("Detalhe técnico pendente")).toBeVisible();
    expect(
      await summary.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);

    const overview = summary.locator("[data-quote-overview]");
    const columns = await overview.evaluate(
      (element) =>
        getComputedStyle(element).gridTemplateColumns.split(" ").filter(Boolean)
          .length,
    );
    expect(columns).toBe(width === 390 ? 1 : 2);

    const review = summary.getByRole("checkbox", { name: /Conferi os dados/ });
    const edit = summary.getByRole("button", {
      name: "Ajustar dados da triagem",
    });
    await page.keyboard.press("Tab");
    await expect(review).toBeFocused();
    await page.keyboard.press("Space");
    // O SSR isolado prova a operação nativa por teclado; o teste Vitest
    // prova o callback controlado e a invalidação de uma revisão antiga.
    await expect(review).toBeChecked();
    await page.keyboard.press("Tab");
    await expect(edit).toBeFocused();
    expect((await edit.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(
      await edit.evaluate((element) => getComputedStyle(element).outlineStyle),
    ).not.toBe("none");

    const a11y = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(a11y.violations).toEqual([]);
    await test.info().attach(`resumo-sintetico-${width}px`, {
      body: await summary.screenshot({ animations: "disabled" }),
      contentType: "image/png",
    });

    if (width === 1440) {
      // A largura relevante para um futuro consumidor é a do container, não
      // a do monitor. Uma sheet estreita continua em coluna única.
      await page.locator("main").evaluate((element) => {
        element.style.maxWidth = "390px";
      });
      expect(
        await overview.evaluate(
          (element) =>
            getComputedStyle(element)
              .gridTemplateColumns.split(" ")
              .filter(Boolean).length,
        ),
      ).toBe(1);
      expect(
        await summary.evaluate(
          (element) => element.scrollWidth <= element.clientWidth,
        ),
      ).toBe(true);
    }
  });
}
