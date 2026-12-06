import { expect, test, type BrowserContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { renderRecoveryPage } from "../src/lib/error-recovery.mjs";

const origin = "https://recovery.example.test";
const previewOrigin = "https://preview.example.test";
const fixtureNumber = "5500000000000";
const body = renderRecoveryPage("unavailable", {
  baseUrl: origin,
  whatsappNumber: fixtureNumber,
  externalNavigation: true,
});

async function isolate(context: BrowserContext, calls: string[]) {
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === previewOrigin && url.pathname === "/failure") {
      await route.fulfill({
        status: 500,
        contentType: "text/html; charset=utf-8",
        body,
      });
    } else if (url.origin === origin && url.pathname === "/logo.webp") {
      await route.fulfill({
        path: "public/logo.webp",
        contentType: "image/webp",
      });
    } else if (url.origin === "https://wa.me") {
      calls.push(url.toString());
      await route.fulfill({
        status: 200,
        contentType: "text/plain",
        body: "QA intercepted; no message sent",
      });
    } else {
      await route.abort();
    }
  });
}

for (const width of [390, 768, 1440]) {
  test(`contingência HTML 500 em ${width}px: relato direto, sem JS`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width, height: 900 },
      reducedMotion: "reduce",
    });
    const calls: string[] = [];
    await isolate(context, calls);
    try {
      const page = await context.newPage();
      expect((await page.goto(`${previewOrigin}/failure`))?.status()).toBe(500);
      await expect(
        page.getByRole("img", { name: "O Técnico de Informática" }),
      ).toBeVisible();
      await expect(page.getByRole("link")).toHaveCount(2);
      await expect(
        page.getByRole("link", { name: "Tentar novamente" }),
      ).toHaveAttribute("href", "");
      const report = page.getByRole("link", {
        name: /Comunicar erro pelo WhatsApp/,
      });
      await expect(report).toBeVisible();
      await expect(report).toHaveAttribute("data-funnel-skip", "1");
      expect(calls).toHaveLength(0);
      const popupPromise = page.waitForEvent("popup");
      await report.click();
      const popup = await popupPromise;
      await popup.waitForLoadState();
      expect(calls).toHaveLength(1);
      const url = new URL(calls[0]);
      expect(url.pathname).toBe(`/${fixtureNumber}`);
      expect(url.searchParams.get("text")).toContain("OTI-ERR-LOAD");
      expect(url.searchParams.get("text")).toContain(`Site: ${origin}`);
      await expect(page).toHaveURL(`${previewOrigin}/failure`);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1,
        ),
      ).toBe(true);
      await popup.close();
    } finally {
      await context.close();
    }
  });
}

test("a11y contingência independente: contraste e rótulos", async ({
  page,
  context,
}) => {
  await isolate(context, []);
  await page.goto(`${previewOrigin}/failure`);
  const result = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(result.violations).toEqual([]);
});
