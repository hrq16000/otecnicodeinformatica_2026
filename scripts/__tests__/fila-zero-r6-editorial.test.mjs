import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";
import { getBlogPosts } from "../prerender-cities.mjs";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";

const handoff = JSON.parse(
  readFileSync("docs/seo/OTI-FILA-ZERO-F2-R6-20261205.json", "utf8"),
);
const { posts, duplicates } = await getBlogPosts();
const bySlug = new Map(posts.map((post) => [post.slug, post]));
const approved = new Set(EDITORIAL_WAVE.map((entry) => entry.slug));
const routeTree = readFileSync("src/routeTree.gen.ts", "utf8");
const routeExists = (path) =>
  path.startsWith("/blog/")
    ? bySlug.has(path.slice(6))
    : routeTree.includes(`fullPath: '${path}'`);
const visible = (raw) =>
  raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\{[^{}]{0,120}\}/g, " ")
    .replace(/[{}]/g, " ")
    .trim();
const words = (str) => str.split(/\s+/).filter((w) => w.length > 1).length;
const stopwords = new Set(
  (
    "a o e de da do das dos em no na nos nas um uma uns umas para por com sem que se ao aos à às " +
    "os as ou como mais menos muito pouco já não sim seu sua seus suas ele ela eles elas isso isto " +
    "esse essa este esta aquele aquela quando onde qual quais quem porque pois entre sobre até " +
    "também depois antes cada todo toda todos todas ser está estão foi são pode podem deve devem " +
    "fazer faz feito ter tem têm há vai vão nesse nessa neste nesta pelo pela pelos pelas"
  ).split(/\s+/),
);
const tokenize = (raw) =>
  new Set(
    visible(raw)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !stopwords.has(w)),
  );
const jaccard = (a, b) => {
  const intersection = [...a].filter((w) => b.has(w)).length;
  return intersection / (a.size + b.size - intersection || 1);
};
const proposed = handoff.articles.filter(
  (article) => article.status === "proposto",
);

describe("recuperação editorial Windows, hardware e manutenção R6", () => {
  it("preserva o parser TSX e evita colisões entre as origens editoriais", () => {
    const source = ts.createSourceFile(
      "blogPostsContent.tsx",
      readFileSync("src/data/blogPostsContent.tsx", "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    expect(source.parseDiagnostics).toEqual([]);
    expect(duplicates).toEqual([]);
  });

  it.each(handoff.articles)(
    "$slug mantém conteúdo efetivo, data e referências",
    (article) => {
      const post = bySlug.get(article.slug);
      expect(post?.origin).toBe("manual");
      expect(post.title).toBe(article.title);
      expect(post.date).toBe(article.originalDate);
      expect(post.lead.length).toBeGreaterThan(80);
      expect(post.raw).toContain("<h2>Perguntas frequentes</h2>");
      expect(
        post.raw.match(/<h3>[^<]+\?<\/h3>/g)?.length,
      ).toBeGreaterThanOrEqual(2);
      expect(post.raw).toContain("<h2>Referências oficiais</h2>");
      expect(article.sources.length).toBeGreaterThanOrEqual(2);
      for (const { url } of article.sources) {
        expect(url).toMatch(/^https:\/\//);
        expect(post.raw).toContain(url.replaceAll("&", "&amp;"));
      }
      expect(post.raw).not.toMatch(/wa\.me\/|api\.whatsapp\.com/);
      for (const link of article.linksOut) {
        expect(routeExists(link), link).toBe(true);
        expect(post.raw).toContain(`to="${link}"`);
      }
      for (const link of article.linksIn) {
        expect(routeExists(link), link).toBe(true);
      }
    },
  );

  it.each(proposed)(
    "$slug satisfaz densidade, evidência de capa e similaridade objetiva",
    (article) => {
      const post = bySlug.get(article.slug);
      // Corpo editorial próprio, sem crédito, referências ou CTA.
      const body = post.raw
        .split("content: (")[1]
        .split("<p>Crédito da fotografia")[0];
      expect(words(visible(body))).toBeGreaterThanOrEqual(700);
      expect(article.cover.license).toBeTruthy();
      expect(article.cover.attribution).toContain("Wikimedia Commons");
      expect(existsSync(`public${article.cover.src}`)).toBe(true);
      expect(post.raw).toContain(`image: "${article.cover.src}"`);
      const comparison = new Set([...approved, ...proposed.map((x) => x.slug)]);
      comparison.delete(article.slug);
      const tokens = tokenize(post.raw);
      for (const slug of comparison) {
        expect(
          jaccard(tokens, tokenize(bySlug.get(slug).raw)),
          `similaridade com ${slug}`,
        ).toBeLessThanOrEqual(0.6);
      }
    },
  );
});
