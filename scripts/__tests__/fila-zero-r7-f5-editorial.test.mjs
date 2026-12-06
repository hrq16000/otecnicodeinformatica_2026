import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";
import { getBlogPosts } from "../prerender-cities.mjs";

const handoff = JSON.parse(
  readFileSync("docs/seo/OTI-FILA-ZERO-F5-R7-20261205.json", "utf8"),
);
const { posts, duplicates } = await getBlogPosts();
const bySlug = new Map(posts.map((post) => [post.slug, post]));
// R7 permanece inventário histórico. Somente as substituições documentadas
// na R8 são verificadas pelas evidências atuais, sem perder os controles R7.
const r8 = JSON.parse(
  readFileSync("docs/seo/OTI-FILA-ZERO-F5-R8-20261205.json", "utf8"),
);
const current = new Map(r8.articles.map((article) => [article.slug, article]));
const sourceReplacements = {
  "https://prod.cursor.com/help/account-and-billing/pricing":
    "https://docs.grok.com/build/agents-window/help/account-and-billing/pricing",
  "https://support.apple.com/en-gb/101604":
    "https://support.apple.com/en-euro/120745",
};
const proposed = handoff.articles.filter(
  (article) => article.status === "proposto",
);
const visible = (raw) =>
  raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\{[^{}]{0,120}\}/g, " ")
    .replace(/[{}]/g, " ")
    .trim();
const words = (raw) =>
  visible(raw)
    .split(/\s+/)
    .filter((w) => w.length > 1).length;

describe("R7 F5 recuperação editorial sem promoção", () => {
  it("preserva TSX sintaticamente válido e inventário único do lote", () => {
    const source = ts.createSourceFile(
      "blogPostsContent.tsx",
      readFileSync("src/data/blogPostsContent.tsx", "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    expect(source.parseDiagnostics).toEqual([]);
    expect(duplicates).toEqual([]);
    expect(handoff.articles).toHaveLength(39);
    expect(new Set(handoff.articles.map(({ slug }) => slug)).size).toBe(39);
    expect(proposed).toHaveLength(5);
    expect(handoff.counts.actuallyIndexable).toBe(0);
  });
  it.each(handoff.articles)(
    "$slug tem revisão original, FAQ, links e fontes",
    (article) => {
      const post = bySlug.get(article.slug);
      expect(post?.origin).toBe("manual");
      const revised = current.get(article.slug);
      expect(post.title).toBe(revised.title);
      if (article.slug !== "melhores-ias-para-programacao-2026") {
        expect(revised.title).toBe(article.title);
      } else {
        expect(revised.title).toContain("Grok Build (Cursor)");
      }
      expect(post.date).toBe(article.originalDate);
      expect(post.lead.length).toBeGreaterThan(80);
      expect(post.raw).toContain("<h2>Perguntas frequentes</h2>");
      expect(
        post.raw.match(/<h3>[^<]+\?<\/h3>/g)?.length,
      ).toBeGreaterThanOrEqual(2);
      expect(post.raw).toContain("<h2>Referências oficiais</h2>");
      expect(article.sources.length).toBeGreaterThanOrEqual(2);
      for (const { url, verifiedAt } of article.sources) {
        expect(url).toMatch(/^https:\/\//);
        expect(verifiedAt).toBe("2026-12-05");
        const resolvedUrl = sourceReplacements[url] ?? url;
        expect(
          revised.sources.some((source) => source.url === resolvedUrl),
        ).toBe(true);
        expect(post.raw).toContain(resolvedUrl.replaceAll("&", "&amp;"));
      }
      for (const link of [
        ...article.linksOut,
        ...article.linksIn,
        ...article.linksInRecommended,
      ]) {
        expect(bySlug.has(link.slice(6)), link).toBe(true);
      }
      for (const link of article.linksOut)
        expect(post.raw).toContain(`to="${link}"`);
      expect(post.raw).not.toMatch(
        /wa\.me\/|api\.whatsapp\.com|precisodeum\.com\.br/i,
      );
    },
  );
  it.each(proposed)(
    "$slug tem densidade e capa licenciada candidata",
    (article) => {
      const post = bySlug.get(article.slug);
      const body = post.raw
        .split("content: (")[1]
        .split("<p>Crédito da fotografia")[0];
      expect(words(body)).toBeGreaterThanOrEqual(700);
      expect(article.words).toBeGreaterThanOrEqual(700);
      expect(article.cover.attribution).toContain("Wikimedia Commons");
      expect(article.cover.license).toMatch(/^CC BY/);
      expect(existsSync(`public${article.cover.src}`)).toBe(true);
      expect(post.raw).toContain(`image: "${article.cover.src}"`);
      const [credit, originalUrl] = article.cover.attribution.split(" — ");
      expect(credit).toContain(article.cover.license);
      expect(post.raw).toContain(credit);
      expect(post.raw).toContain(`href="${originalUrl}"`);
      expect(post.raw).toContain(
        `href="${current.get(article.slug).cover.licenseUrl}"`,
      );
    },
  );
  it("não propõe indexação para intenção comercial incerta ou legado incompatível", () => {
    const held = handoff.articles.filter(
      (a) => a.classificacao !== "recuperável",
    );
    expect(held).toHaveLength(8);
    for (const article of held) {
      expect(article.status).toBe("retido");
      expect(article.hold).toBeTruthy();
      expect(article.cover).toBeNull();
    }
  });
  it("distingue fluxo legítimo de conta e a disponibilidade atual do fine-tuning", () => {
    expect(bySlug.get("como-recuperar-conta-google-bloqueada").raw).toContain(
      "não autoriza remover proteções",
    );
    expect(bySlug.get("como-treinar-ia-customizada-fine-tuning").raw).toContain(
      "15 de dezembro de 2026",
    );
    expect(bySlug.get("como-treinar-ia-customizada-fine-tuning").raw).toContain(
      "sem acesso para novos usuários",
    );
  });
});
