import { expect, test, type BrowserContext } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { renderRecoveryPage } from "../src/lib/error-recovery.mjs";

const origin = "https://recovery.example.test";
const previewOrigin = "https://preview.example.test";
const fixtureNumber = "5500000000000";
const body = renderRecoveryPage("unavailable", { baseUrl: origin, whatsappNumber: fixtureNumber, externalNavigation: true });

async function isolate(context: BrowserContext, calls: string[]) {
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === previewOrigin && url.pathname === "/failure") {
      await route.fulfill({ status: 500, contentType: "text/html; charset=utf-8", body });
    } else if (url.origin === origin && url.pathname === "/servicos") {
      await route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: "<h1>Serviços oficiais</h1>" });
    } else if (url.origin === origin && url.pathname === "/logo.webp") {
      await route.fulfill({ path: "public/logo.webp", contentType: "image/webp" });
    } else if (url.origin === "https://wa.me") {
      calls.push(url.toString());
      await route.fulfill({ status: 200, contentType: "text/plain", body: "QA intercepted; no message sent" });
    } else {
      await route.abort();
    }
  });
}

for (const width of [390, 768, 1440]) {
  test(`contingência HTML 500 em ${width}px: PF/PJ, revisão e saída independente, sem JS`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const calls: string[] = [];
    await isolate(context, calls);
    try {
      const page = await context.newPage();
      expect((await page.goto(`${previewOrigin}/failure`))?.status()).toBe(500);
      await expect(page.getByRole("img", { name: "O Técnico de Informática" })).toBeVisible();
      await expect(page.getByRole("link", { name: /Abrir site oficial em nova aba/ })).toHaveAttribute("href", `${origin}/`);
      const services = page.getByRole("link", { name: /Ver serviços disponíveis/ });
      await expect(services).toHaveAttribute("href", `${origin}/servicos`);
      const escapePromise = page.waitForEvent("popup");
      await services.click();
      const official = await escapePromise;
      await expect(official.getByRole("heading", { name: "Serviços oficiais" })).toBeVisible();
      await official.close();
      await expect(page).toHaveURL(`${previewOrigin}/failure`);
      await page.getByRole("link", { name: /Chamar o técnico pelo canal oficial/ }).click();
      const profile = width === 768 ? "Para uma empresa ou organização" : "Para mim ou minha residência";
      await page.getByText(profile, { exact: true }).click();
      const form = page.getByRole("form", { name: `Triagem emergencial — ${profile}` });
      const message = form.getByRole("textbox");
      await expect(message).toHaveValue(new RegExp(profile));
      const text = `QA sem envio — ${profile}\nEquipamento: notebook\nSintoma: não liga`;
      await message.fill(text);
      const submit = form.getByRole("button", { name: /Abrir WhatsApp/ });
      await submit.click();
      expect(calls).toHaveLength(0);
      await form.getByRole("checkbox").check();
      const popupPromise = page.waitForEvent("popup");
      await submit.click();
      const popup = await popupPromise;
      await popup.waitForLoadState();
      expect(calls).toHaveLength(1);
      expect(new URL(calls[0]).searchParams.get("text")?.replace(/\r\n/g, "\n")).toBe(text);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
      await popup.close();
    } finally {
      await context.close();
    }
  });
}

test("a11y contingência independente: contraste, rótulos e revisão", async ({ page, context }) => {
  await isolate(context, []);
  await page.goto(`${previewOrigin}/failure`);
  await page.getByText("Para mim ou minha residência", { exact: true }).click();
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations).toEqual([]);
});
