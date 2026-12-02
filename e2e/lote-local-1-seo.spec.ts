import { test, expect } from "@playwright/test";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

/**
 * RODADA 5 — contrato SEO do Lote Local 1 (12 URLs).
 *
 * Cada URL é validada em seis dimensões: meta robots, canonical, presença no
 * sitemap, breadcrumbs visíveis, JSON-LD (BreadcrumbList + WebPage/LocalBusiness)
 * e ao menos um link interno para o pai declarado na política.
 */

type Caso = {
  path: string;
  indexavel: boolean;
  canonical: string;
  sitemap: boolean;
  pai: string;
};

const LOTE_LOCAL_1: Caso[] = [
  // Cidades âncora do lote
  { path: "/tecnico-informatica-curitiba", indexavel: true, canonical: "/tecnico-informatica-curitiba", sitemap: true, pai: "/" },
  { path: "/tecnico-informatica-sao-jose-pinhais", indexavel: true, canonical: "/tecnico-informatica-sao-jose-pinhais", sitemap: true, pai: "/" },
  // Bairros âncora
  { path: "/bairros/batel", indexavel: true, canonical: "/bairros/batel", sitemap: true, pai: "/tecnico-informatica-curitiba" },
  { path: "/bairros/cic", indexavel: true, canonical: "/bairros/cic", sitemap: true, pai: "/tecnico-informatica-curitiba" },
  { path: "/bairros/agua-verde", indexavel: true, canonical: "/bairros/agua-verde", sitemap: true, pai: "/tecnico-informatica-curitiba" },
  { path: "/bairros/centro", indexavel: true, canonical: "/bairros/centro", sitemap: true, pai: "/tecnico-informatica-curitiba" },
  { path: "/bairros/portao", indexavel: true, canonical: "/bairros/portao", sitemap: true, pai: "/tecnico-informatica-curitiba" },
  // Rodada 5C (lote 2) — promovidos após receberem conteúdo local autoral
  { path: "/servicos/formatacao-computador/curitiba", indexavel: true, canonical: "/servicos/formatacao-computador/curitiba", sitemap: true, pai: "/servicos/formatacao" },
  { path: "/servicos/remocao-virus/curitiba", indexavel: true, canonical: "/servicos/remocao-virus/curitiba", sitemap: true, pai: "/servicos/remocao-de-virus" },
  { path: "/servicos/upgrade-ssd/curitiba", indexavel: true, canonical: "/servicos/upgrade-ssd/curitiba", sitemap: true, pai: "/servicos/upgrade-ssd-ram" },
  // Rodada 5C — promovidos por intenção local (logística própria)
  { path: "/servicos/conserto-notebook/curitiba", indexavel: true, canonical: "/servicos/conserto-notebook/curitiba", sitemap: true, pai: "/servicos/manutencao-de-notebook" },
  { path: "/servicos/conserto-pc/curitiba", indexavel: true, canonical: "/servicos/conserto-pc/curitiba", sitemap: true, pai: "/servicos/manutencao-de-computador" },

];

// O projeto entrega as páginas indexáveis por SSR. Validamos o HTML HTTP
// servido pelo preview e lemos os sitemaps gerados no diretório público.
const PUBLIC_DIR = resolve("public");

let sitemapPaths: Set<string> | null = null;

function carregarSitemap(): Set<string> {
  if (sitemapPaths) return sitemapPaths;
  const paths = new Set<string>();
  const arquivos = existsSync(PUBLIC_DIR)
    ? readdirSync(PUBLIC_DIR).filter((f) => /^sitemap.*\\.xml$/.test(f) && !/images|news|index/.test(f))
    : [];
  for (const arquivo of arquivos) {
    for (const m of readFileSync(resolve(PUBLIC_DIR, arquivo), "utf8").matchAll(/<loc>([^<]+)<\\/loc>/g)) {
      try {
        paths.add(new URL(m[1]).pathname.replace(/\\/$/, "") || "/");
      } catch {
        /* ignora loc inválido */
      }
    }
  }
  sitemapPaths = paths;
  return paths;
}
for (const caso of LOTE_LOCAL_1) {
  test(`contrato SEO — ${caso.path}`, async ({ page, request, baseURL }) => {
    const base = baseURL ?? "http://localhost:8080";

    const base = baseURL ?? "http://localhost:8080";
    const url = new URL(caso.path, base).toString();
    const response = await request.get(url);
    expect(response.status(), `${caso.path}: HTTP ${response.status()}`).toBe(200);
    const html = await response.text();

    // 1. meta robots coerente com a política
    const robots = html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["']/i)?.[1] ?? "";
    expect(robots, `${caso.path} sem meta robots`).not.toBe("");
    expect(/noindex/i.test(robots), `${caso.path}: robots "${robots}"`).toBe(!caso.indexavel);

    // 2. canonical apontando para o alvo declarado
    const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1];
    expect(canonical, `${caso.path} sem canonical`).toBeTruthy();
    expect(new URL(canonical!, base).pathname.replace(/\/$/, "") || "/").toBe(caso.canonical);

    // 3. sitemap
    const paths = carregarSitemap();
    expect(paths.has(caso.path.replace(/\/$/, "")), `${caso.path} no sitemap`).toBe(caso.sitemap);

    // 4. JSON-LD com BreadcrumbList e um nó de página/negócio
    const tipos: string[] = [];
    for (const bloco of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
      try {
        const coleta = (n: unknown): void => {
          if (Array.isArray(n)) return n.forEach(coleta);
          if (n && typeof n === "object") {
            const o = n as Record<string, unknown>;
            if (typeof o["@type"] === "string") tipos.push(o["@type"] as string);
            if (Array.isArray(o["@type"])) tipos.push(...(o["@type"] as string[]));
            if (o["@graph"]) coleta(o["@graph"]);
          }
        };
        coleta(JSON.parse(bloco[1]));
      } catch {
        /* bloco inválido é coberto por outro gate */
      }
    }
    expect(tipos, `${caso.path} sem BreadcrumbList`).toContain("BreadcrumbList");
    expect(
      tipos.some((t) => ["WebPage", "LocalBusiness", "Service", "FAQPage"].includes(t)),
      `${caso.path} sem nó de página (tipos: ${tipos.join(", ")})`,
    ).toBe(true);

    // 5. breadcrumbs visíveis na aplicação renderizada
    await page.goto(caso.path, { waitUntil: "domcontentloaded" });
    await page.waitForLoadState("networkidle");
    await expect(page.locator('nav[aria-label*="rilha" i], nav[aria-label*="readcrumb" i]').first()).toBeVisible();

    // 6. link interno para o pai declarado
    const linkPai = page.locator(`a[href="${caso.pai}"]`).first();
    await expect(linkPai, `${caso.path} sem link para o pai ${caso.pai}`).toHaveCount(1);
  });
}
