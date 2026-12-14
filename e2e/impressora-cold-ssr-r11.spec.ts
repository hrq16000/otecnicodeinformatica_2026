import { expect, test } from "@playwright/test";
import { SITE_URL } from "./site-env";

const PATH = "/conserto-impressora-curitiba";
const TITLE = "Assistência Técnica e Conserto de Impressora em Curitiba";
const CTA_LOCATIONS = [
  "impressora_curitiba_hero_whatsapp",
  "impressora_curitiba_hero_agendar",
  "impressora_curitiba_final_whatsapp",
  "impressora_curitiba_final_agendar",
] as const;
const DIALOG = '[role="dialog"][data-triage="1"]';

type SchemaNode = Record<string, unknown>;
function schemaNodes(value: unknown): SchemaNode[] {
  if (Array.isArray(value)) return value.flatMap(schemaNodes);
  if (!value || typeof value !== "object") return [];
  const node = value as SchemaNode;
  return [node, ...schemaNodes(node["@graph"])];
}

test.describe("Impressora Curitiba — SSR frio sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [390, 768, 1440]) {
    test("H1, conteúdo, SEO, FAQ e fallback SSR em " + width + "px", async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const response = await page.goto(PATH, { waitUntil: "load" });
      expect(response?.status()).toBe(200);
      expect(new URL(page.url()).pathname).toBe(PATH);

      const main = page.locator("main");
      const h1 = main.getByRole("heading", { level: 1, name: TITLE, exact: true });
      await expect(h1).toBeVisible();
      const box = await h1.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeGreaterThan(0);
      expect(box!.height).toBeGreaterThan(0);
      await expect(main.getByText("Problemas que resolvemos", { exact: true })).toBeVisible();
      await expect(main.getByRole("link", { name: /roteiro de diagnóstico de impressão/i })).toBeVisible();

      const descriptionTag = page.locator('meta[name="description"]');
      await expect(descriptionTag).toHaveCount(1);
      const description = await descriptionTag.getAttribute("content");
      expect(description?.trim().length ?? 0).toBeGreaterThan(20);
      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toHaveCount(1);
      await expect(canonical).toHaveAttribute("href", SITE_URL + PATH);
      const robotsTag = page.locator('meta[name="robots"]');
      await expect(robotsTag).toHaveCount(1);
      const robots = await robotsTag.getAttribute("content");
      expect(robots).toBeTruthy();
      expect(robots ?? "").not.toMatch(/noindex/i);
      expect(response?.headers()["x-robots-tag"] ?? "").not.toMatch(/noindex/i);

      const nodes = (await page.locator('script[type="application/ld+json"]').allTextContents())
        .flatMap((json) => schemaNodes(JSON.parse(json)));
      const faqs = nodes.filter((node) => node["@type"] === "FAQPage");
      expect(faqs).toHaveLength(1);
      const questions = faqs[0].mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
      expect(questions.length).toBeGreaterThan(0);
      expect(new Set(questions.map((question) => question.name)).size).toBe(questions.length);
      for (const question of questions) {
        const item = main.locator("details").filter({ hasText: question.name });
        await expect(item).toHaveCount(1);
        await expect(item.locator("summary")).toBeVisible();
        await item.locator("summary").click();
        await expect(item).toContainText(question.acceptedAnswer.text);
      }

      const fallbackCtas = main.locator('a[data-wa-funnel="required"]');
      await expect(fallbackCtas).toHaveCount(4);
      for (const cta of await fallbackCtas.all()) {
        const href = await cta.getAttribute("href");
        expect(href?.startsWith("https://")).toBe(true);
        expect(["wa.me", "api.whatsapp.com"].some((host) => href?.includes(host))).toBe(true);
      }
    });
  }
});

test.describe("Impressora Curitiba — CTAs contextuais no funil canônico", () => {
  for (const width of [390, 768, 1440]) {
    test("quatro posições únicas abrem a triagem sem WhatsApp externo em " + width + "px", async ({ page }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 900 });
      let externalRequests = 0;
      page.on("request", (request) => {
        if (request.url().includes("wa.me") || request.url().includes("api.whatsapp.com")) externalRequests += 1;
      });
      await page.goto(PATH);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "1");
      const reject = page.getByRole("button", { name: /^Recusar$/i });
      if (await reject.isVisible().catch(() => false)) await reject.click();

      const ctas = page.locator('main a[data-wa-funnel="required"]');
      await expect(ctas).toHaveCount(4);
      const locations = await ctas.evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("data-cta-location")),
      );
      expect(locations).toEqual([...CTA_LOCATIONS]);
      expect(new Set(locations).size).toBe(4);

      for (const location of CTA_LOCATIONS) {
        const cta = page.locator('main a[data-cta-location="' + location + '"]');
        await expect(cta).toHaveAttribute("data-wa-funnel", "required");
        await expect(cta).toHaveAttribute("data-ai-entry-surface", "service");
        await expect(cta).toHaveAttribute("data-ai-entry-route", PATH);
        await expect(cta).toHaveAttribute("data-ai-entry-city", "Curitiba");
        await expect(cta).toHaveAttribute("data-ai-entry-uf", "PR");
        await expect(cta).toHaveAttribute("data-ai-entry-area-source", "route_suggestion");
        const message = await cta.getAttribute("data-wa-message");
        expect(message).toContain("Área anunciada: Curitiba, PR (sugestão da página; confirmar o local do atendimento).");
      }

      const origin = page.url();
      for (const location of CTA_LOCATIONS) {
        const cta = page.locator('main a[data-cta-location="' + location + '"]');
        await cta.scrollIntoViewIfNeeded();
        await cta.click();
        const dialog = page.locator(DIALOG);
        await expect(dialog).toBeVisible({ timeout: 10000 });
        await expect.poll(() => page.evaluate((loc) => {
          const log = (window as unknown as {
            __waFunnelOpenLog?: { cta_location: string; has_preset: boolean }[];
          }).__waFunnelOpenLog ?? [];
          return log.some((item) => item.cta_location === loc && item.has_preset);
        }, location)).toBe(true);
        expect(page.url()).toBe(origin);
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden({ timeout: 5000 });
      }
      expect(externalRequests).toBe(0);
    });
  }
});
