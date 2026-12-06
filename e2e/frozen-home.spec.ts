import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
const frozenHomeMeta = JSON.parse(
  readFileSync(
    new URL("../src/frozen-home/meta.json", import.meta.url),
    "utf8",
  ),
) as typeof import("../src/frozen-home/meta.json");

const versions = ["lp4", "lp5", "lp6", "lp7"] as const;

test.describe("Arquivo visual da Home", () => {
  for (const width of [390, 768, 1440]) {
    test(`quatro versões independentes em ${width}px`, async ({
      page,
      baseURL,
    }, info) => {
      test.skip(
        info.project.name !== "chromium",
        "Matriz explícita em Chromium",
      );
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL!).origin
          ? route.continue()
          : route.abort(),
      );
      for (const lp of versions) {
        const response = await page.goto(
          `/${lp}?utm_source=qa-frozen-home&utm_medium=test`,
          { waitUntil: "domcontentloaded" },
        );
        expect(response?.status()).toBe(200);
        const archived = page.locator(`[data-frozen-home="${lp}"]`);
        await expect(archived).toBeVisible();
        await expect(archived.locator("h1")).toHaveCount(1);
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          "content",
          "index, follow",
        );
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          "href",
          new RegExp(`/${lp}$`),
        );
        await expect(
          page.locator(
            `link[rel="stylesheet"][href="/frozen-home/${lp}/styles.css"]`,
          ),
        ).toHaveCount(1);
        await expect(archived.locator("header img").first()).toBeVisible();
        // O texto autorizado pode ocupar outra quantidade de linhas; nenhuma
        // parte da introdução ou navegação histórica pode transbordar.
        for (const locator of [
          archived.locator("h1"),
          archived.locator("h1 + p"),
          archived.getByRole("navigation", { name: "breadcrumb", exact: true }),
        ]) {
          await expect(locator).toBeVisible();
          const bounds = await locator.boundingBox();
          expect(bounds).not.toBeNull();
          expect(bounds!.x).toBeGreaterThanOrEqual(-1);
          expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width + 1);
          expect(bounds!.height).toBeGreaterThan(0);
        }
        await expect
          .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
          .toBeLessThanOrEqual(width + 1);
        if (lp !== "lp5") {
          const composer = archived.locator('[data-entry-surface="home"]');
          await expect(composer).toBeVisible();
          await composer
            .getByRole("button", { name: "Não liga", exact: true })
            .click();
          await expect(
            composer.getByRole("textbox", { name: "O que está acontecendo?" }),
          ).not.toHaveValue("");
        } else {
          await expect(
            archived.getByPlaceholder(
              "Ex.: liga e desliga sozinho, Wi-Fi cai, perdi arquivos…",
            ),
          ).toBeEditable();
        }
      }
      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-frozen-home]")).toHaveCount(0);
      await expect(page.locator('link[href^="/frozen-home/"]')).toHaveCount(0);
    });
  }

  for (const lp of versions) {
    test(`CTA do cabeçalho de ${lp} abre a triagem canônica sem envio`, async ({
      page,
      baseURL,
    }, info) => {
      test.skip(
        info.project.name !== "chromium",
        "Matriz explícita em Chromium",
      );
      await page.addInitScript(() =>
        localStorage.setItem("lgpd_consent_v1", "denied"),
      );
      await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL!).origin
          ? route.continue()
          : route.abort(),
      );
      await page.goto(`/${lp}?utm_source=qa-frozen-home&utm_medium=test`);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const entry = page.locator(
        `[data-frozen-home="${lp}"] header [data-cta-location="header_agendar"]`,
      );
      const originalUrl = page.url();
      await entry.click();
      const dialog = page.locator('[role="dialog"][data-triage="1"]');
      await expect(dialog).toBeVisible();
      await expect(dialog).toHaveCount(1);
      expect(page.url()).toBe(originalUrl);
    });
  }

  test("HTML servido sem JavaScript e sitemap", async ({
    browser,
    baseURL,
    request,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      baseURL,
    });
    try {
      const page = await context.newPage();
      const titles = new Set<string>();
      const descriptions = new Set<string>();
      const headings = new Map<string, string>();
      const introductions = new Set<string>();
      for (const lp of versions) {
        expect((await page.goto(`/${lp}`))?.status()).toBe(200);
        const archived = page.locator(`[data-frozen-home="${lp}"]`);
        await expect(archived.locator("h1")).toHaveCount(1);
        await expect(archived.locator("h1")).toBeVisible();
        await expect(archived.locator("h1 + p")).toBeVisible();
        const meta = frozenHomeMeta[lp];
        const canonical = page.locator('link[rel="canonical"]');
        await expect(canonical).toHaveCount(1);
        await expect(canonical).toHaveAttribute("href", new RegExp(`/${lp}$`));
        const canonicalUrl = (await canonical.getAttribute("href"))!;
        const origin = new URL(canonicalUrl).origin;
        await expect(page.locator("title")).toHaveCount(1);
        await expect(page).toHaveTitle(meta.title);
        const description = page.locator('meta[name="description"]');
        await expect(description).toHaveCount(1);
        await expect(description).toHaveAttribute("content", meta.description);
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
          "content",
          canonicalUrl,
        );
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
          "content",
          "index, follow",
        );
        // A trilha SSR precisa corresponder à navegação visível, e as outras
        // versões são irmãs: nunca etapas fictícias na hierarquia.
        const breadcrumb = archived.getByRole("navigation", {
          name: "breadcrumb",
          exact: true,
        });
        await expect(breadcrumb).toHaveCount(1);
        const home = breadcrumb.getByRole("link", { name: "Home atual" });
        await expect(home).toHaveAttribute("href", "/");
        const current = breadcrumb.locator('[aria-current="page"]');
        await expect(current).toBeVisible();
        const currentName = (await current.innerText()).trim();
        expect(currentName).toContain(lp.toUpperCase());
        const script = page.locator(
          'script[type="application/ld+json"][data-schema-key="breadcrumb"]',
        );
        await expect(script).toHaveCount(1);
        expect(JSON.parse((await script.textContent())!)).toEqual({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "@id": `${canonicalUrl}#breadcrumb`,
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home atual",
              item: `${origin}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: currentName,
              item: canonicalUrl,
            },
          ],
        });
        const webpage = page.locator('script[data-schema-key="web-page"]');
        await expect(webpage).toHaveCount(1);
        expect(JSON.parse((await webpage.textContent())!).breadcrumb).toEqual({
          "@id": `${canonicalUrl}#breadcrumb`,
        });
        titles.add(await page.title());
        descriptions.add((await description.getAttribute("content"))!);
        headings.set(lp, (await archived.locator("h1").innerText()).trim());
        introductions.add(
          (await archived.locator("h1 + p").innerText()).trim(),
        );
      }
      expect(titles.size).toBe(versions.length);
      expect(descriptions.size).toBe(versions.length);
      expect(headings.get("lp5")).not.toBe(headings.get("lp4"));
      expect(headings.get("lp7")).not.toBe(headings.get("lp6"));
      expect(introductions.size).toBe(versions.length);
      const response = await request.get("/sitemap-main.xml");
      expect(response.ok()).toBeTruthy();
      const xml = await response.text();
      for (const lp of versions)
        expect(xml).toMatch(new RegExp(`/${lp}</loc>`));
    } finally {
      await context.close();
    }
  });
});
