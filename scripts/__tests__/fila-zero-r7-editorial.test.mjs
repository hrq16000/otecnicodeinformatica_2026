import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { getBlogPosts } from "../prerender-cities.mjs";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";

const files = ["PRIORIDADE", "RESIDUAL"].map((phase) =>
  JSON.parse(
    readFileSync(`docs/seo/OTI-FILA-ZERO-F2-R7-${phase}.json`, "utf8"),
  ),
);
const articles = files.flatMap((file) => file.articles);
// R7 permanece histórico; verificar tanto o arquivo original quanto o vigente em R8.
const r8Covers = new Map(
  JSON.parse(
    readFileSync("docs/seo/OTI-FILA-ZERO-F2-R8-LOTE.json", "utf8"),
  ).articles.map((a) => [a.slug, a.cover]),
);
const sources = new Map(
  files.flatMap((file) => file.sources).map((source) => [source.id, source]),
);
const { posts, duplicates } = await getBlogPosts();
const bySlug = new Map(posts.map((post) => [post.slug, post]));
const approved = new Set(EDITORIAL_WAVE.map((entry) => entry.slug));
const routes = readFileSync("src/routeTree.gen.ts", "utf8");
const hostList = readFileSync("src/lib/blogEditorialSources.ts", "utf8")
  .split("export const ALLOWED_SOURCE_HOSTS = [")[1]
  .split("]")[0];
const hosts = new Set([...hostList.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
const routeExists = (path) =>
  path.startsWith("/blog/")
    ? bySlug.has(path.slice(6))
    : routes.includes(`fullPath: '${path}'`);
const body = (raw) =>
  raw.split("content: (")[1].split("<p>Crédito da fotografia")[0];
const tokens = (raw) =>
  new Set(
    raw
      .replace(/<[^>]*>/g, " ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3),
  );
const similarity = (a, b) => {
  const intersection = [...a].filter((w) => b.has(w)).length;
  return intersection / (a.size + b.size - intersection || 1);
};

describe("R7: lote editorial sem promoção automática", () => {
  it("preserva 14 slugs existentes, owners únicos e a decisão F4", () => {
    expect(duplicates).toEqual([]);
    expect(articles).toHaveLength(14);
    expect(new Set(articles.map((a) => a.slug)).size).toBe(14);
    expect(new Set(articles.map((a) => a.ownerId)).size).toBe(14);
    expect(
      articles.filter((a) => a.status === "qualificado-para-decisao-f4"),
    ).toHaveLength(13);
    expect(
      articles
        .filter((a) => a.status === "condicionado-classificacao-f4")
        .map((a) => a.slug),
    ).toEqual(["como-fazer-manutencao-nobreak"]);
    expect(
      articles.every(
        (a) =>
          !("status" in a.approvalFields) &&
          !("approvedAt" in a.approvalFields),
      ),
    ).toBe(true);
  });

  it.each(articles)(
    "$slug: conteúdo, fonte, licença, entrada e destino efetivos",
    (a) => {
      const p = bySlug.get(a.slug);
      expect(p?.origin).toBe("manual");
      expect(p.date).toBe(a.originalDate);
      expect(p.title).toBe(a.hubSummary.title);
      expect(
        body(p.raw)
          .replace(/<[^>]*>/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 1).length,
      ).toBeGreaterThanOrEqual(700);
      expect(p.raw).toContain("<h2>Perguntas frequentes</h2>");
      expect(p.raw).toContain("<h2>Referências oficiais</h2>");
      expect(p.raw).not.toMatch(/wa\.me\/|api\.whatsapp\.com/);
      expect(a.manifest.sources.length).toBeGreaterThanOrEqual(2);
      for (const id of a.manifest.sources) {
        const source = sources.get(id);
        expect(source?.supports.length).toBeGreaterThan(0);
        expect(p.raw).toContain(source.url.replaceAll("&", "&amp;"));
        const host = new URL(source.url).hostname;
        if (!hosts.has(host)) {
          expect(a.slug).toBe("como-fazer-manutencao-nobreak");
          expect(["www.se.com", "iportal.se.com", "download.se.com"]).toContain(
            host,
          );
          expect(a.status).toBe("condicionado-classificacao-f4");
        }
      }
      expect(
        createHash("sha256")
          .update(readFileSync("public" + a.cover.src))
          .digest("hex"),
      ).toBe(a.cover.sha256);
      const activeCover = r8Covers.get(a.slug) || a.cover;
      expect(
        createHash("sha256")
          .update(readFileSync("public" + activeCover.src))
          .digest("hex"),
      ).toBe(activeCover.sha256);
      expect(p.raw).toContain(activeCover.sourceUrl);
      if (activeCover.licenseUrl)
        expect(p.raw).toContain(activeCover.licenseUrl);
      for (const link of [a.inboundActual, ...(a.inboundAdditional || [])]) {
        const from = bySlug.get(link.from.slice(6));
        expect(from?.raw).toContain(`to="${link.to}"`);
      }
      for (const path of [
        a.waveEntry.pilar,
        a.waveEntry.apoio,
        ...a.doNotDuplicate,
        ...(a.linksOut || []),
      ]) {
        expect(routeExists(path), path).toBe(true);
      }
      expect(a.ownerEntry.ownerId).toBe(a.ownerId);
    },
  );

  it("mantém diferenciação lexical contra aprovados e entre candidatos, sem substituir revisão de intenção", () => {
    const candidateSlugs = new Set(articles.map((a) => a.slug));
    for (const a of articles) {
      const candidate = tokens(body(bySlug.get(a.slug).raw));
      for (const p of posts.filter(
        (p) =>
          p.slug !== a.slug &&
          (approved.has(p.slug) || candidateSlugs.has(p.slug)),
      )) {
        expect(
          similarity(candidate, tokens(p.raw)),
          `${a.slug} × ${p.slug}`,
        ).toBeLessThanOrEqual(0.6);
      }
    }
  });
});
