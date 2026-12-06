import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import ts from "typescript";
import sharp from "sharp";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";
import { getBlogPosts } from "../prerender-cities.mjs";

const report = JSON.parse(
  readFileSync("docs/seo/OTI-FILA-ZERO-F2-R8-LOTE.json", "utf8"),
);
const { posts, duplicates } = await getBlogPosts();
const bySlug = new Map(posts.map((p) => [p.slug, p]));
const sources = new Map(report.sources.map((s) => [s.id, s]));
const file = readFileSync("src/data/blogPostsContent.tsx", "utf8");
const routes = readFileSync("src/routeTree.gen.ts", "utf8");
const approvedHosts = readFileSync("src/lib/blogEditorialSources.ts", "utf8")
  .split("export const ALLOWED_SOURCE_HOSTS = [")[1]
  .split("]")[0];
const proposed = new Set(report.hostProposals.map((h) => h.host));
const routeExists = (path) =>
  path.startsWith("/blog/")
    ? bySlug.has(path.slice(6))
    : routes.includes(`fullPath: '${path}'`);
const candidateSlugs = new Set(report.articles.map((a) => a.slug));

describe("R8 F2: revisão editorial sem promoção", () => {
  it("preserva a sintaxe TSX, slugs únicos e decisão independente de F4", () => {
    const ast = ts.createSourceFile(
      "blogPostsContent.tsx",
      file,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    expect(ast.parseDiagnostics).toEqual([]);
    expect(duplicates).toEqual([]);
    expect(candidateSlugs.size).toBe(11);
    expect(new Set(report.articles.map((a) => a.ownerId)).size).toBe(11);
    expect(report.ownerOfApproval).toBe("F4");
    for (const a of report.articles) {
      expect(a.approvalFields.authorType).toBe("organization");
      expect(a.approvalFields.authorId).toBe("org:tecnico-em-curitiba");
      expect(a.approvalFields).not.toHaveProperty("approvedAt");
      expect(a.approvalFields).not.toHaveProperty("status");
    }
  });
  it.each(report.articles)(
    "$slug: metadados, FAQ, referências, rotas, capa e entrada",
    async (a) => {
      const p = bySlug.get(a.slug);
      expect(p?.origin).toBe("manual");
      expect(p.date).toBe(a.originalDate);
      for (const k of ["title", "excerpt", "category", "readTime"])
        expect(p[k]).toBe(a.hubSummary[k]);
      expect(p.raw).toContain("<h2>Perguntas frequentes</h2>");
      expect(p.raw).toContain("<h2>Referências oficiais</h2>");
      expect(p.raw).toContain(`image: "${a.cover.src}"`);
      expect(p.raw).toContain(a.cover.sourceUrl);
      if (a.cover.licenseUrl) expect(p.raw).toContain(a.cover.licenseUrl);
      expect(
        createHash("sha256")
          .update(readFileSync("public" + a.cover.src))
          .digest("hex"),
      ).toBe(a.cover.sha256);
      expect(a.manifest.sources.length).toBeGreaterThanOrEqual(2);
      for (const id of a.manifest.sources) {
        const s = sources.get(id);
        expect(s?.supports.length).toBeGreaterThan(0);
        expect(p.raw).toContain(s.url.replaceAll("&", "&amp;"));
        const host = new URL(s.url).hostname;
        if (!approvedHosts.includes(`"${host}"`)) {
          expect(proposed.has(host)).toBe(true);
          // Depois da classificação F4, a condição pode ser removida no registro central.
          expect(a.status).toMatch(/^condicionado/);
        }
      }
      for (const link of [a.inboundActual, ...(a.inboundAdditional || [])]) {
        expect(bySlug.get(link.from.slice(6))?.raw).toContain(
          `to="${link.to}"`,
        );
      }
      for (const path of [
        ...a.linksOut,
        ...a.doNotDuplicate,
        a.waveEntry.pilar,
        a.waveEntry.apoio,
      ]) {
        expect(routeExists(path), path).toBe(true);
      }
      for (const path of a.linksOut) expect(p.raw).toContain(`to="${path}"`);
      if (a.cover.variants) {
        expect(Object.keys(a.cover.variants)).toHaveLength(6);
        for (const [filename, v] of Object.entries(a.cover.variants)) {
          const bytes = readFileSync(filename);
          expect(createHash("sha256").update(bytes).digest("hex")).toBe(
            v.sha256,
          );
          expect(bytes.length).toBe(v.bytes);
          const meta = await sharp(bytes).metadata();
          expect(meta.width).toBe(v.width);
          expect(meta.height).toBe(v.height);
          expect(meta.exif).toBeUndefined();
        }
      }
      expect(p.raw).not.toMatch(/wa\.me\/|api\.whatsapp\.com/);
    },
  );
  it("separa os três objetivos Linux e o guia aprovado de migração", () => {
    const ids = [
      "linux-vs-windows-diferencas-qual-escolher",
      "distribuicoes-linux-qual-melhor-para-voce",
      "linux-para-pc-antigo-leve-rapido",
      "trocar-windows-por-linux-vale-a-pena",
    ];
    const words = (raw) =>
      new Set(
        raw
          .split("content: (")
          .at(-1)
          .split("<p>Crédito da fotografia")[0]
          .replace(/<[^>]*>/g, " ")
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9\s]/g, " ")
          .split(/\s+/)
          .filter((w) => w.length > 3),
      );
    for (let i = 0; i < ids.length; i++) {
      const a = words(bySlug.get(ids[i]).raw);
      for (let j = i + 1; j < ids.length; j++) {
        const b = words(bySlug.get(ids[j]).raw);
        const common = [...a].filter((w) => b.has(w)).length;
        expect(
          common / (a.size + b.size - common || 1),
          `${ids[i]} × ${ids[j]}`,
        ).toBeLessThanOrEqual(0.6);
      }
    }
  });
  it("exige entrada editorial já aprovada, quatro novos guias e oito capas reais dedicadas", () => {
    const approved = new Set(EDITORIAL_WAVE.map((e) => e.slug));
    for (const a of report.articles.slice(-4)) {
      expect(
        [a.inboundActual, ...(a.inboundAdditional || [])].some((link) =>
          approved.has(link.from.slice(6)),
        ),
      ).toBe(true);
      expect(a.words).toBeGreaterThanOrEqual(700);
    }
    expect(report.articles.filter((a) => a.cover.variants)).toHaveLength(8);
    expect(
      report.articles
        .filter((a) => a.status === "condicionado-classificacao-f4")
        .map((a) => a.slug)
        .sort(),
    ).toEqual([
      "como-fazer-manutencao-nobreak",
      "distribuicoes-linux-qual-melhor-para-voce",
      "linux-para-pc-antigo-leve-rapido",
    ]);
    expect(
      bySlug.get("como-criar-conta-usuario-windows-criancas").raw,
    ).toContain("futura retirada do aplicativo Family Safety para Windows");
  });
  it("mantém limites elétricos e documentação histórica", () => {
    const ups = bySlug.get("como-fazer-manutencao-nobreak").raw;
    const kb = bySlug.get("windows-11-atualizacao-kb5074105-novidades").raw;
    expect(ups).toContain("sem abrir o gabinete, mesmo fora da tomada");
    expect(ups).toContain("Não tente descarregar capacitores");
    expect(ups).toContain(
      "Nenhum autoteste deve ser iniciado nessas condições",
    );
    expect(kb).toContain(
      "referência histórica, não uma recomendação de download atual",
    );
    expect(kb).toContain("26100.7705");
    expect(kb).toContain("26200.7705");
    expect(kb).toContain(
      "anterior à KB5074105; não representa a atualização nem a versão vigente",
    );
    expect(ups).toContain("remova o aterramento");
    expect(ups).toContain("não copie suas conexões");
    expect(kb).toContain(
      "/blog/windows-11-atualizacao-kb5074105-novidades.jpg",
    );
    expect(
      report.articles.find((a) => a.slug === "como-fazer-manutencao-nobreak")
        .status,
    ).toMatch(/^condicionado/);
  });
});
