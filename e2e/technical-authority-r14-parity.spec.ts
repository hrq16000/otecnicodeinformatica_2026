import { expect, test } from "@playwright/test";

const routes = [
  ["/problemas/wifi-instavel", 9],
  ["/problemas/computador-desliga-sozinho", 10],
  ["/problemas/impressora-nao-imprime", 9],
] as const;

for (const [route, count] of routes) {
  test(`FAQ integral no HTML frio: ${route}`, async ({ request, page }) => {
    const response = await request.get(route);
    expect(response.status()).toBe(200);
    const html = await response.text();
    const result = await page.evaluate((source) => {
      const doc = new DOMParser().parseFromString(source, "text/html");
      const nodes: Record<string, unknown>[] = [];
      function visit(value: unknown) {
        if (Array.isArray(value)) {
          value.forEach(visit);
        } else if (value && typeof value === "object") {
          const node = value as Record<string, unknown>;
          if (node["@type"] === "FAQPage") nodes.push(node);
          Object.values(node).forEach(visit);
        }
      }
      for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
        visit(JSON.parse(script.textContent ?? ""));
      }
      doc.querySelectorAll("script, style, template, [hidden]").forEach((el) => el.remove());
      const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
      const body = normalize(doc.querySelector("main")?.textContent ?? "");
      const entries = nodes.flatMap((node) => {
        const items = node.mainEntity as { name: string; acceptedAnswer: { text: string } }[];
        return items.map((item) => {
          const question = normalize(item.name);
          const answer = normalize(item.acceptedAnswer.text);
          return {
            question,
            answer,
            present: body.includes(question) && body.includes(answer),
          };
        });
      });
      return { nodes: nodes.length, entries };
    }, html);
    expect(result.nodes).toBe(1);
    expect(result.entries).toHaveLength(count);
    expect(new Set(result.entries.map((item) => item.question)).size).toBe(count);
    for (const entry of result.entries) {
      expect(entry.answer.length).toBeGreaterThan(0);
      expect(entry.present, entry.question).toBe(true);
    }
  });
}
