import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { SITE_URL } from "./site-env";

type Node = Record<string, unknown>;
type Pair = { question: string; answer: string };
const policy = JSON.parse(readFileSync(new URL("../src/lib/localIndexPolicy.json", import.meta.url), "utf8")) as {
  entities: Array<{ path: string; family: string; indexability: string }>;
};
const paths = ["/empresa-de-ti-curitiba", ...policy.entities.filter(
  x => x.family === "SERVICO_CIDADE" && x.indexability === "index",
).map(x => x.path)];
const resume = process.env.OTI_R15_SSR_RESUME === "1";
const previous = JSON.parse(readFileSync(new URL("./r14-ssr-passed.json", import.meta.url), "utf8")) as { passed: Array<{path: string; width: number}> };
const completed = new Set(previous.passed.map(p => p.path + "@" + p.width));
const normalize = (s: string) => s.replace(/\s+/g, " ").trim();
function nodes(value: unknown): Node[] {
  if (Array.isArray(value)) return value.flatMap(nodes);
  if (!value || typeof value !== "object") return [];
  const node = value as Node;
  return [...(node["@type"] ? [node] : []), ...nodes(node["@graph"])];
}
function hasType(node: Node, type: string) {
  const value = node["@type"];
  return value === type || (Array.isArray(value) && value.includes(type));
}
function stable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value as Node).sort(([a], [b]) => a.localeCompare(b)).map(
    ([key, item]) => [key, stable(item)],
  ));
}
async function schemas(page: Page) {
  return (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap(
    text => nodes(JSON.parse(text)),
  );
}
function identities(list: Node[]) {
  return list.filter(n => !hasType(n, "FAQPage")).map(n =>
    JSON.stringify([n["@type"], n["@id"] ?? stable(n)]),
  ).sort();
}
async function visiblePairs(page: Page): Promise<Pair[]> {
  const section = page.locator("main section").filter({
    has: page.getByRole("heading", { level: 2, name: /perguntas frequentes/i }),
  });
  if (await section.count() === 0) return [];
  await expect(section).toHaveCount(1);
  const details = section.locator("details");
  const pairs: Pair[] = [];
  if (await details.count()) {
    for (const detail of await details.all()) {
      const summary = detail.locator("summary");
      await expect(summary).toBeVisible();
      if (await detail.getAttribute("open") === null) {
        // Native keyboard activation, no DOM mutation or force click. The
        // mobile consent overlay intercepted pointer clicks in all 68 traces.
        await summary.press("Enter", { timeout: 3000 });
        await expect(detail).toHaveAttribute("open", "");
      }
      const answer = detail.locator(":scope > div");
      await expect(answer).toBeVisible();
      pairs.push({ question: normalize(await summary.innerText()), answer: normalize(await answer.innerText()) });
    }
  } else {
    for (const heading of await section.getByRole("heading", { level: 3 }).all()) {
      await expect(heading).toBeVisible();
      const answer = heading.locator("xpath=following-sibling::p[1]");
      await expect(answer).toBeVisible();
      pairs.push({ question: normalize(await heading.innerText()), answer: normalize(await answer.innerText()) });
    }
  }
  return pairs;
}

test.describe("R14-F2 — complementary cold SSR evidence (no runtime changes)", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });
  test("same inventory of 70 commercial routes", () => {
    expect(paths).toHaveLength(70);
    expect(new Set(paths).size).toBe(70);
    expect(completed.size).toBe(83);
    expect(previous.passed.every(p => paths.includes(p.path) && [390, 768, 1440].includes(p.width))).toBe(true);
  });
  for (const width of [390, 768, 1440]) {
    for (const path of paths) {
      if (resume && completed.has(path + "@" + width)) continue;
      test(path + " at " + width, async ({ page, browser }) => {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(path, { waitUntil: "load" });
        expect(response?.status()).toBe(200);
        expect(response?.request().redirectedFrom()).toBeNull();
        await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE_URL + path);
        expect((await page.locator('meta[name="robots"]').getAttribute("content")) ?? "").not.toMatch(/noindex/i);
        expect(response?.headers()["x-robots-tag"] ?? "").not.toMatch(/noindex/i);
        const h1 = page.locator("main h1");
        await expect(h1).toHaveCount(1);
        await expect(h1).toBeVisible();
        const box = await h1.boundingBox();
        expect(box?.width ?? 0).toBeGreaterThan(0);
        expect(box?.height ?? 0).toBeGreaterThan(0);
        expect(normalize(await page.locator("main").innerText()).length).toBeGreaterThan(100);
        expect(await h1.evaluate(e => !!e.closest("[hidden],[aria-hidden=true]"))).toBe(false);

        const list = await schemas(page);
        const ids = list.map(n => n["@id"]).filter((id): id is string => typeof id === "string");
        expect(new Set(ids).size).toBe(ids.length);
        expect(new Set(list.map(n => JSON.stringify(stable(n)))).size).toBe(list.length);
        expect(list.some(n => hasType(n, "WebPage"))).toBe(true);
        expect(list.some(n => hasType(n, "BreadcrumbList"))).toBe(true);
        const faq = list.filter(n => hasType(n, "FAQPage"));
        const pairs = await visiblePairs(page);
        expect(faq).toHaveLength(pairs.length ? 1 : 0);
        if (pairs.length) {
          const entities = faq[0].mainEntity as Node[];
          expect(Array.isArray(entities)).toBe(true);
          const schemaPairs = entities.map(n => {
            expect(hasType(n, "Question")).toBe(true);
            const answer = n.acceptedAnswer as Node;
            expect(hasType(answer, "Answer")).toBe(true);
            expect(typeof n.name).toBe("string");
            expect(typeof answer.text).toBe("string");
            return { question: normalize(String(n.name)), answer: normalize(String(answer.text)) };
          });
          expect(new Set(pairs.map(p => p.question)).size).toBe(pairs.length);
          expect(schemaPairs).toEqual(pairs);
        }
        // Compare non-FAQ schema identities with the hydrated version, not a
        // guessed global list. One desktop comparison per route.
        if (width === 1440) {
          const context = await browser.newContext({ javaScriptEnabled: true, viewport: { width, height: 900 }, reducedMotion: "reduce" });
          try {
            const hydrated = await context.newPage();
            const target = new URL(page.url());
            target.searchParams.set("utm_source", "qa");
            target.searchParams.set("utm_medium", "qa");
            await context.route("**/*", route => new URL(route.request().url()).origin === target.origin
              ? route.continue() : route.abort());
            await hydrated.goto(target.href, { waitUntil: "load" });
            await expect(hydrated.locator("main h1")).toBeVisible();
            await expect.poll(async () => identities(await schemas(hydrated))).toEqual(identities(list));
          } finally {
            await context.close();
          }
        }
      });
    }
  }
  for (const path of ["/servicos/servico-inexistente-xyz/curitiba", "/servicos/conserto-pc/cidade-inexistente-xyz"]) {
    for (const suffix of ["", "?utm_source=qa&utm_medium=qa"]) {
      test("404 " + path + suffix, async ({ page }) => {
        expect((await page.goto(path + suffix))?.status()).toBe(404);
        await expect(page.getByRole("heading", { level: 1, name: "Página não encontrada" })).toBeVisible();
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      });
    }
  }
});
