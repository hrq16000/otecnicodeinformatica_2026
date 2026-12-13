import { expect, test } from "@playwright/test";
import { SITE_URL } from "./site-env";

const PATH = "/conserto-impressora-curitiba";
const TITLE = "Assistência Técnica e Conserto de Impressora em Curitiba";

type SchemaNode = Record<string, unknown>;

function schemaNodes(value: unknown): SchemaNode[] {
  if (Array.isArray(value)) return value.flatMap(schemaNodes);
  if (!value || typeof value !== "object") return [];
  const node = value as SchemaNode;
  return [node, ...schemaNodes(node["@graph"])];
}

test.describe("Impressora Curitiba — conteúdo primário no SSR sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [390, 768, 1440]) {
    test(`H1, conteúdo e FAQ visíveis em ${width}px`, async ({ page }) => {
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
      await expect(main.getByRole("link", { name: /impressora não imprime/i })).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + PATH);
      const robots = await page.locator('meta[name="robots"]').getAttribute("content");
      expect(robots ?? "").not.toMatch(/noindex/i);
      expect(response?.headers()["x-robots-tag"] ?? "").not.toMatch(/noindex/i);
      const nodes = (await page.locator('script[type="application/ld+json"]').allTextContents())
        .flatMap((text) => schemaNodes(JSON.parse(text)));
      const faqs = nodes.filter((node) => node["@type"] === "FAQPage");
      expect(faqs).toHaveLength(1);
      const questions = faqs[0].mainEntity as Array<{ name: string; acceptedAnswer: { text: string } }>;
      expect(questions.length).toBeGreaterThan(0);
      expect(new Set(questions.map((q) => q.name)).size).toBe(questions.length);
      for (const question of questions) {
        await expect(main.getByText(question.name, { exact: true })).toBeVisible();
        await expect(main).toContainText(question.acceptedAnswer.text);
      }
    });
  }
});
