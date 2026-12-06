import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { getBlogPosts } from "../prerender-cities.mjs";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";

const load = (path) => JSON.parse(readFileSync(path, "utf8"));
const r7 = load("docs/seo/OTI-FILA-ZERO-F5-R7-20261205.json");
const r8 = load("docs/seo/OTI-FILA-ZERO-F5-R8-20261205.json");
const handoff = load("docs/seo/OTI-FILA-ZERO-F5-R8-CANDIDATOS.json");
const { posts, duplicates } = await getBlogPosts();
const bySlug = new Map(posts.map((post) => [post.slug, post]));
const approved = new Set(EDITORIAL_WAVE.map((entry) => entry.slug));
const candidateSlugs = new Set(handoff.articles.map((a) => a.slug));
const body = (raw) =>
  raw
    .split("content: (")[1]
    .split("<p>Crédito da fotografia")[0]
    .split("<h2>Referências oficiais")[0];
const words = (raw) =>
  body(raw)
    .replace(/<[^>]+>/g, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1).length;
const hasLink = (raw, path) =>
  raw.includes(`to="${path}"`) || raw.includes(`href="${path}"`);
const tokens = (raw) =>
  new Set(
    raw
      .replace(/<[^>]+>/g, " ")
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

describe("F5 R8: conteúdo, licenças e handoff, sem aprovação automática", () => {
  it("preserva os 39 slugs R7 e separa 15 propostas de 24 retidas", () => {
    expect(duplicates).toEqual([]);
    expect(r8.articles).toHaveLength(39);
    expect(new Set(r8.articles.map((a) => a.slug))).toEqual(
      new Set(r7.articles.map((a) => a.slug)),
    );
    expect(handoff.articles).toHaveLength(15);
    expect(new Set(handoff.articles.map((a) => a.ownerId)).size).toBe(15);
    expect(handoff.actuallyIndexable).toBe(0);
    expect(r8.articles.filter((a) => a.indexable)).toHaveLength(0);
    expect(r8.articles.filter((a) => a.modifiedInR8)).toHaveLength(22);
  });

  it.each(r8.articles)("$slug: datas, lead, FAQ, fontes e destinos", (a) => {
    const p = bySlug.get(a.slug);
    expect(p?.origin).toBe("manual");
    expect(p.date).toBe(a.originalDate);
    expect(p.raw).toContain('className="lead"');
    expect(p.raw).toContain("<h2>Perguntas frequentes</h2>");
    expect(p.raw).toContain("<h2>Referências oficiais</h2>");
    expect(p.raw).not.toMatch(/wa\.me\/|api\.whatsapp\.com\//);
    expect(a.sources.length).toBeGreaterThanOrEqual(2);
    for (const source of a.sources) {
      // O inventário R8 é evidência histórica imutável. F4 validou a referência primária
      // na integração; apenas esta substituição exata é autorizada.
      const url =
        source.url ===
        "https://forum.cursor.com/t/cursor-is-now-grok-build/179623/1"
          ? "https://grok.com/news/cursor-is-now-grok-build"
          : source.url;
      expect(p.raw).toContain(url.replaceAll("&", "&amp;"));
    }
    for (const path of a.linksOut) {
      expect(bySlug.has(path.slice(6)), path).toBe(true);
      expect(hasLink(p.raw, path), path).toBe(true);
    }
  });

  it.each(handoff.articles)(
    "$slug: fotografia real, crédito, entrada e profundidade",
    (a) => {
      const p = bySlug.get(a.slug);
      expect(words(p.raw)).toBeGreaterThanOrEqual(700);
      expect(p.raw).toContain(`image: "${a.cover.src}"`);
      expect(p.raw).toContain(a.cover.sourceUrl);
      expect(p.raw).toContain(a.cover.licenseUrl);
      expect(a.cover.width).toBe(1200);
      expect(a.cover.height).toBe(630);
      expect(
        createHash("sha256")
          .update(readFileSync("public" + a.cover.src))
          .digest("hex"),
      ).toBe(a.cover.sha256);
      expect(approved.has(a.inboundActual.from.slice(6))).toBe(true);
      expect(
        hasLink(
          bySlug.get(a.inboundActual.from.slice(6)).raw,
          a.inboundActual.to,
        ),
      ).toBe(true);
      expect(a.approvalFields).not.toHaveProperty("status");
      expect(a.approvalFields).not.toHaveProperty("approvedAt");
    },
  );

  it("diferencia léxico sem substituir revisão humana da intenção", () => {
    for (const a of handoff.articles) {
      const terms = tokens(body(bySlug.get(a.slug).raw));
      for (const p of posts.filter(
        (p) =>
          p.slug !== a.slug &&
          (approved.has(p.slug) || candidateSlugs.has(p.slug)),
      )) {
        expect(
          similarity(terms, tokens(p.raw)),
          `${a.slug} × ${p.slug}`,
        ).toBeLessThanOrEqual(0.6);
      }
    }
  });

  it("não transforma legados em ofertas, e mantém as duas capas faltantes retidas", () => {
    const legacy = r8.articles.filter(
      (a) => a.category === "CFTV" || a.slug.includes("preciso-de-um"),
    );
    expect(legacy).toHaveLength(13);
    for (const a of legacy) {
      expect(candidateSlugs.has(a.slug)).toBe(false);
      expect(bySlug.get(a.slug).raw).not.toMatch(
        /wa\.me\/|api\.whatsapp\.com\/|to="\/contato/,
      );
    }
    expect(
      r8.articles
        .filter((a) => a.status === "retido-capa-real")
        .map((a) => a.slug)
        .sort(),
    ).toEqual([
      "como-economizar-bateria-celular",
      "como-instalar-aplicativos-celular-com-seguranca",
    ]);
  });

  it("corrige transições e não equipara assinatura a consumo ilimitado", () => {
    const coding = bySlug.get("melhores-ias-para-programacao-2026").raw;
    expect(coding).toContain("Grok Build");
    expect(coding).not.toContain("prod.cursor.com/help");
    expect(
      bySlug.get("como-instalar-aplicativos-celular-com-seguranca").raw,
    ).toContain("No Brasil, a Conta Apple");
    for (const slug of [
      "automatizar-tarefas-com-ia-n8n-make",
      "ia-para-pequenas-empresas-como-comecar",
      "melhores-ias-para-programacao-2026",
      "melhores-ferramentas-ia-gratuitas-2026",
    ]) {
      expect(bySlug.get(slug).raw).toContain("20001626-api-credits-benefit");
    }
  });
});
