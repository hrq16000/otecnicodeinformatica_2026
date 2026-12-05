import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { getBlogPosts } from "../prerender-cities.mjs";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const old = "docs/seo/OTI-FILA-ZERO-F5-R8-20261205.json";
const oldCandidates = "docs/seo/OTI-FILA-ZERO-F5-R8-CANDIDATOS.json";
const r8 = read(old);
const r9 = read("docs/seo/OTI-FILA-ZERO-F5-R9-CANDIDATOS.json");
const evidence = read("docs/seo/OTI-FILA-ZERO-F5-R9-CAPAS.json");
const { posts, duplicates } = await getBlogPosts();
const bySlug = new Map(posts.map((post) => [post.slug, post]));
const approved = new Set(EDITORIAL_WAVE.map((entry) => entry.slug));
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const gitBlob = (bytes) => createHash("sha1").update(`blob ${bytes.length}\0`).update(bytes).digest("hex");
const targets = ["como-economizar-bateria-celular", "como-instalar-aplicativos-celular-com-seguranca"];
// A F1 já integrou a R8 e substituiu exatamente uma URL oficial, conforme
// instrução F4 #672. A R9 continua sem alterar os arquivos históricos.
// Reverter apenas essa substituição comprovada recupera o hash R8 exato.
function assertHistoricalBlob(path, expected, kind) {
  const bytes = readFileSync(path);
  if (gitBlob(bytes) === expected) return;
  const checked = r9.scopeEvidence.integrationCompatibility;
  expect(gitBlob(bytes)).toBe(checked.observedIntegrationBlobShas[kind]);
  const text = bytes.toString("utf8");
  expect(text.split(checked.to).length - 1).toBe(checked.occurrences[kind]);
  const restored = Buffer.from(text.replaceAll(checked.to, checked.from), "utf8");
  expect(gitBlob(restored)).toBe(expected);
}
const variants = evidence.assets.flatMap((asset) => asset.variants);

describe("F5/R9: duas capas mobile licenciadas, sem reescrita ou aprovação automática", () => {
  it("preserva os inventários históricos e delimita dois candidatos novos", () => {
    expect(duplicates).toEqual([]);
    expect(r8.articles).toHaveLength(39);
    assertHistoricalBlob(old, r9.scopeEvidence.historicalInventoryBlobSha, "inventory");
    assertHistoricalBlob(oldCandidates, r9.scopeEvidence.historicalCandidatesBlobSha, "candidates");
    expect(read(oldCandidates).articles).toHaveLength(15);
    expect(r9.articles.map((a) => a.slug).sort()).toEqual([...targets].sort());
    expect(r9.scopeEvidence.unchangedArticleSlugs).toHaveLength(37);
    expect(r9.scopeEvidence.unchangedArticleSlugs.sort()).toEqual(
      r8.articles.map((a) => a.slug).filter((slug) => !targets.includes(slug)).sort(),
    );
    expect(r9.counts.candidatesTotal).toBe(17);
    expect(r9.counts.remainingPhotoHolds).toBe(0);
    expect(r9.actuallyIndexable).toBe(0);
    expect(r9.promotionRequiresF4).toBe(true);
    expect(r8.articles.filter((a) => a.status === "retido-capa-real").map((a) => a.slug).sort()).toEqual([...targets].sort());
  });

  it.each(r9.articles)("$slug: conteúdo original, FAQ, entrada, licença e texto alternativo", (a) => {
    const p = bySlug.get(a.slug);
    const before = r8.articles.find((v) => v.slug === a.slug);
    const photo = evidence.assets.find((v) => v.slug === a.slug);
    const delta = r9.scopeEvidence.deltas[a.slug];
    expect(p.origin).toBe("manual");
    expect(p.date).toBe(before.originalDate);
    expect(p.title).toBe(before.title);
    expect(p.raw).toContain(delta.imageLine);
    expect(p.raw).toContain(delta.credit);
    expect(sha256(p.raw.replace(delta.imageLine, "").replace(delta.credit, ""))).toBe(delta.baselineSha256);
    expect(a.words).toBe(before.words);
    expect(a.words).toBeGreaterThanOrEqual(700);
    expect(a.sources).toEqual(before.sources);
    expect(a.linksOut).toEqual(before.linksOut);
    expect(p.raw.indexOf(delta.credit)).toBeLessThan(p.raw.indexOf("<h2>Perguntas frequentes</h2>"));
    expect(p.raw).toContain(photo.sourceUrl);
    expect(p.raw).toContain(photo.licenseUrl);
    expect(p.raw).toContain(photo.author);
    expect(a.cover.alt).toBe(photo.alt);
    expect(a.cover.alt.length).toBeGreaterThan(30);
    expect(a.cover.license).toBe("Licença Pexels");
    expect(a.cover.licenseUrl).toBe("https://www.pexels.com/license/");
    expect(a.cover.attribution).toBe(photo.attribution);
    expect(a.approvalFields).not.toHaveProperty("status");
    expect(a.approvalFields).not.toHaveProperty("approvedAt");
    expect(a.indexable).toBe(false);
    expect(approved.has(a.inboundActual.from.slice(6))).toBe(true);
    const source = bySlug.get(a.inboundActual.from.slice(6)).raw;
    expect(source.includes(`to="${a.inboundActual.to}"`) || source.includes(`href="${a.inboundActual.to}"`)).toBe(true);
    expect(a.cover.sha256).toBe(photo.variants.find((v) => v.path === a.cover.src).sha256);
    expect(a.similarity.value).toBeLessThanOrEqual(0.6);
  });

  it("declara duas fotos distintas e seis variantes por foto", () => {
    expect(new Set(evidence.assets.map((a) => a.original.sha256)).size).toBe(2);
    expect(new Set(variants.map((v) => v.sha256)).size).toBe(12);
    for (const asset of evidence.assets) {
      expect(asset.sourceUrl).toMatch(/^https:\/\/www\.pexels\.com\/photo\//);
      expect(asset.original.width).toBeGreaterThanOrEqual(1200);
      expect(asset.sourceType).toBe("PEXELS");
      expect(asset.imageOrigin).toBe("licensed");
      expect(asset.variants.map((v) => `${v.width}:${v.format}`).sort()).toEqual([
        "1200:avif", "1200:jpeg", "1200:webp", "768:avif", "768:jpeg", "768:webp",
      ]);
    }
  });

  it.each(variants)("$path: decodificação, dimensões, hash e metadados", async (v) => {
    const bytes = readFileSync("public" + v.path);
    expect(bytes.length).toBe(v.byteLength);
    expect(bytes.length).toBeLessThanOrEqual(220 * 1024);
    expect(sha256(bytes)).toBe(v.sha256);
    expect(gitBlob(bytes)).toBe(v.gitBlobSha);
    const pipeline = sharp(bytes);
    const { data, info } = await pipeline.clone().raw().toBuffer({ resolveWithObject: true });
    const metadata = await pipeline.metadata();
    expect(data.length).toBe(info.width * info.height * info.channels);
    expect([info.width, info.height]).toEqual([v.width, v.height]);
    expect([metadata.width, metadata.height]).toEqual([v.width, v.height]);
    if (v.format === "avif") {
      expect(["heif", "avif"]).toContain(metadata.format);
      expect(bytes.subarray(0, 40).toString("ascii")).toContain("avif");
    } else {
      expect(metadata.format).toBe(v.format);
    }
    expect(metadata.exif).toBeUndefined();
    expect(metadata.iptc).toBeUndefined();
    expect(metadata.xmp).toBeUndefined();
  });
});
