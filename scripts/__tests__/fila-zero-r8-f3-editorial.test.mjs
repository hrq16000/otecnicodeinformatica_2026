import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { getBlogPosts } from "../prerender-cities.mjs";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";

const report = JSON.parse(
  readFileSync("docs/seo/OTI-FILA-ZERO-F3-R8-20261205.json", "utf8"),
);
const sources = new Map(report.sources.map((s) => [s.id, s]));
const { posts, duplicates } = await getBlogPosts();
const bySlug = new Map(posts.map((p) => [p.slug, p]));
const candidates = new Set(report.articles.map((a) => a.slug));
const approved = new Set(EDITORIAL_WAVE.map((x) => x.slug));
const hostList = readFileSync("src/lib/blogEditorialSources.ts", "utf8")
  .split("export const ALLOWED_SOURCE_HOSTS = [")[1]
  .split("]")[0];
const hosts = new Set([...hostList.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
const routes = readFileSync("src/routeTree.gen.ts", "utf8");
const exists = (path) =>
  path.startsWith("/blog/")
    ? bySlug.has(path.slice(6))
    : routes.includes(`fullPath: '${path}'`);
const body = (raw) =>
  raw.split("content: (")[1].split("<h2>Guias complementares</h2>")[0];
const tokens = (raw) =>
  new Set(
    raw
      .replace(/<[^>]*>/g, " ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((x) => x.length > 3),
  );
const similarity = (a, b) => {
  const intersection = [...a].filter((x) => b.has(x)).length;
  return intersection / (a.size + b.size - intersection || 1);
};

describe("Fila Zero R8 F3 — lote técnico para decisão F4", () => {
  it("mantém 14 propostas de owners distintos, sem aprovação automática", () => {
    expect(duplicates).toEqual([]);
    expect(report.articles).toHaveLength(14);
    expect(candidates.size).toBe(14);
    expect(new Set(report.articles.map((a) => a.ownerId)).size).toBe(14);
    expect(
      report.articles.every(
        (a) =>
          !("approvedAt" in a.approvalFields) &&
          !("status" in a.approvalFields),
      ),
    ).toBe(true);
    expect(
      report.articles
        .filter((a) => a.status === "condicionado-classificacao-f4")
        .map((a) => a.slug)
        .sort(),
    ).toEqual([
      "como-crimpar-cabo-de-rede-rj45",
      "melhores-antivirus-2026-comparativo",
    ]);
  });
  it.each(report.articles)(
    "$slug: conteúdo, FAQ, fontes, capa e links efetivos",
    (a) => {
      const p = bySlug.get(a.slug);
      expect(p?.origin).toBe("manual");
      expect(p.date).toBe(a.originalDate);
      expect(p.title).toBe(a.hubSummary.title);
      expect(p.excerpt).toBe(a.hubSummary.excerpt);
      expect(
        body(p.raw)
          .replace(/<[^>]*>/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 1).length,
      ).toBeGreaterThanOrEqual(700);
      expect(p.raw).toContain("<h2>Perguntas frequentes</h2>");
      expect(p.raw.match(/<h3>/g)).toHaveLength(4);
      expect(p.raw).toContain("<h2>Referências oficiais</h2>");
      expect(p.raw).not.toMatch(
        /diagn[óo]stico\s+gr[áa]tis|diagn[óo]stico\s+gratuito|paga\s+apenas\s+se|garantido|solu[çc][ãa]o\s+definitiva|no\s+mesmo\s+dia|taxa de recuperação:|ddrescue \/dev\/|técnicos certificados|garantir que seus dados|R\$ 80 mil|notificação à ANPD em até 48h|wa\.me\/|api\.whatsapp\.com/i,
      );
      expect(a.manifest.sources.length).toBeGreaterThanOrEqual(2);
      for (const id of a.manifest.sources) {
        const src = sources.get(id);
        expect(src?.supports.length).toBeGreaterThan(0);
        expect(p.raw).toContain(src.url.replaceAll("&", "&amp;"));
        const host = new URL(src.url).hostname;
        if (!hosts.has(host)) {
          expect(a.sourceHostsRequiringF4).toContain(host);
          expect(a.status).toBe("condicionado-classificacao-f4");
        }
      }
      expect(
        createHash("sha256")
          .update(readFileSync("public" + a.cover.src))
          .digest("hex"),
      ).toBe(a.cover.sha256);
      expect(p.raw).toContain(`image: "${a.cover.src}"`);
      expect(p.raw).toContain(a.cover.sourceUrl);
      expect(p.raw).toContain(a.cover.licenseUrl);
      expect(a.inboundActual.length).toBeGreaterThan(0);
      for (const edge of a.inboundActual) {
        expect(bySlug.get(edge.from.slice(6))?.raw).toContain(
          `to="${edge.to}"`,
        );
      }
      for (const path of [
        ...a.linksOut,
        ...a.doNotDuplicate,
        a.inboundProposal.from,
        a.waveEntry.pilar,
        a.waveEntry.apoio,
      ])
        expect(exists(path), path).toBe(true);
      for (const path of a.linksOut) expect(p.raw).toContain(`to="${path}"`);
      expect(a.ownerEntry.ownerId).toBe(a.ownerId);
    },
  );
  it("preserva distinção lexical contra os demais candidatos e aprovados", () => {
    for (const a of report.articles) {
      const candidate = tokens(body(bySlug.get(a.slug).raw));
      for (const p of posts.filter(
        (x) =>
          x.slug !== a.slug &&
          (approved.has(x.slug) || candidates.has(x.slug)) &&
          x.raw,
      )) {
        expect(
          similarity(candidate, tokens(p.raw)),
          `${a.slug} × ${p.slug}`,
        ).toBeLessThanOrEqual(0.6);
      }
    }
  });
});
