/**
 * Build-time SEO sanity check.
 *
 * Modo 1 (arquivo único):  bun scripts/check-seo-basics.ts [index.html]
 *   - <title> presente, não-vazio e diferente do default "Lovable App"
 *   - <meta name="description"> presente e não-default
 *   - exatamente UM <h1> no shell renderizado
 *   O modo --ssr valida o HTML servido em SSR_BASE_URL.
 *
 * Modo 2 (rotas curadas):  bun scripts/check-seo-basics.ts --curated [dist]
 *   Percorre TODO o manifesto indexável curado atual dentro do dist/ e falha se:
 *   - a rota não tiver exatamente um H1
 *   - uma rota não-home usar o H1 ou o parágrafo fallback da homepage
 *   - não houver canonical self-referente
 *   - não houver meta robots explícito
 *   - não houver JSON-LD estático, ou ele for inválido
 *   - breadcrumbs apontarem para URL fora do conjunto conhecido
 *   - não houver links internos contextuais
 *   - duas rotas tiverem o mesmo par H1 + introdução
 *   - existir aggregateRating
 *   - aparecer o ano institucional 1999
 */
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
// @ts-expect-error - harness SSR compartilhado sem tipos
import { prepararSsr, htmlDaRota, statusDaRota } from "./lib/ssr-harness.mjs";
// @ts-expect-error - módulo .mjs sem tipos (fonte única do sitemap indexável)
import { CURATED_PATHS } from "./lib/curated-urls.mjs";
// @ts-expect-error - módulo .mjs sem tipos (fonte única de domínio do remix)
import { BASE_URL } from "./lib/site-env.mjs";
// @ts-expect-error - módulo .mjs sem tipos (extração estrutural de HTML)
import { inspectCuratedContent } from "./lib/curated-context-links.mjs";
// @ts-expect-error - módulo .mjs sem tipos (entidades e identidade JSON-LD)
import { jsonLdEntities, jsonLdTypes, sharedHomeLocalBusiness, isSharedLocalBusiness, breadcrumbDestinationPath, invalidKnownSchemaTypes } from "./lib/curated-jsonld.mjs";

// @ts-expect-error - gate FAQ compartilhado sem tipos
import { inspectFaqParity } from "./lib/faq-parity.mjs";

// Sem VITE_SITE_DOMAIN o remix é fail-closed: URLs relativas, nunca domínio herdado.
const SITE: string = BASE_URL;
const LEGACY_FALLBACK_INTRO = "Conserto de PC e notebook, formatação, remoção de vírus e SSD";

function checkSingleFile(target: string) {
  const path = resolve(process.cwd(), target);
  if (!existsSync(path)) {
    console.error(`[seo-check] arquivo não encontrado: ${path}`);
    process.exit(1);
  }
  checkSingleHtml(target, readFileSync(path, "utf8"));
}

function checkSingleHtml(target: string, html: string) {
  const errors: string[] = [];

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch?.[1]?.trim() ?? "";
  if (!title) errors.push("missing <title>");
  else if (/^lovable app$/i.test(title)) errors.push(`default <title>: "${title}"`);
  else if (title.length > 70) errors.push(`<title> longo (${title.length} chars, ideal ≤ 60)`);

  const descMatch = html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i);
  const desc = descMatch?.[1]?.trim() ?? "";
  if (!desc) errors.push("missing <meta name=description>");
  else if (/^lovable generated project$/i.test(desc)) errors.push(`default meta description: "${desc}"`);
  else if (desc.length > 170) errors.push(`meta description longa (${desc.length} chars, ideal ≤ 160)`);

  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  if (h1Count === 0) errors.push("nenhum <h1> no shell renderizado");
  else if (h1Count > 1) errors.push(`múltiplos <h1> (${h1Count}); deve haver exatamente 1`);

  if (errors.length > 0) {
    console.error(`\n❌ [seo-check] ${target} falhou:`);
    for (const e of errors) console.error(`   • ${e}`);
    console.error("");
    process.exit(1);
  }
  console.log(`✅ [seo-check] ${target} OK — title: "${title.slice(0, 60)}…" | desc: ${desc.length}c | h1: ${h1Count}`);
}

async function checkCurated(distDir: string) {
  const paths = CURATED_PATHS as string[];
  const known = new Set(paths);
  if (!paths.length || known.size !== paths.length || !known.has("/")) {
    console.error("❌ [seo-check curated] manifesto curado vazio, duplicado ou sem Home");
    process.exit(1);
  }
  const ssr = await prepararSsr(paths, { dist: resolve(distDir) });
  const routes = paths.map((path) => ({ path }));
  const seen = new Map<string, string>();
  const seenTitles = new Map<string, string>();
  const seenDescriptions = new Map<string, string>();
  // H1 real da home no build atual — nenhuma rota interna pode repeti-lo.
  const homeHtml = htmlDaRota("/") ?? "";
  const homeH1 = inspectCuratedContent(homeHtml).h1s[0] ?? "";
  const homeLocalBusiness = sharedHomeLocalBusiness(homeHtml, SITE);
  const categories = ["H1", "Introdução", "Main", "Links contextuais", "Canonical", "Robots", "Breadcrumbs", "IDs", "Slots", "JSON-LD", "FAQ", "Metadados", "Status HTTP"] as const;
  type Category = typeof categories[number];
  const failures: string[] = [];
  const rows = new Map(paths.map((path) => [path, {
    path, http: statusDaRota(path) as number | null,
    verified: false, links: 0, failures: [] as Array<{ category: Category; message: string }>,
  }]));
  const fail = (p: string, category: Category, message: string) => {
    failures.push(`${p} → [${category}] ${message}`);
    rows.get(p)!.failures.push({ category, message });
  };

  // JSDOM já fecha cada Window; no Bun, coletar os DOMs descartados entre
  // lotes evita que uma auditoria completa cresça até o limite de memória.
  // Nenhuma rota é pulada e o modo Node não depende deste recurso.
  const runtime = globalThis as typeof globalThis & { Bun?: { gc: (sync: boolean) => void } };
  for (const [index, route] of routes.entries()) {
    if (index > 0 && index % 16 === 0) runtime.Bun?.gc(true);
    const row = rows.get(route.path)!;
    const html = htmlDaRota(route.path);
    if (!html || row.http !== 200) {
      fail(route.path, "Status HTTP", `HTML SSR não verificável (HTTP ${row.http ?? "desconhecido"})`);
      continue;
    }
    row.verified = true;

    const structure = inspectCuratedContent(html, { pagePath: route.path });
    if (!structure.hasContent || structure.mainCount !== 1) fail(route.path, "Main", "main/conteúdo estrutural ausente ou ambíguo");
    for (const id of structure.duplicateIds) fail(route.path, "IDs", `id HTML duplicado: ${id}`);
    const h1s = structure.h1s;
    if (structure.visibleH1Count !== 1) fail(route.path, "H1", `esperado um H1 visível na página, encontrou ${structure.visibleH1Count}`);
    if (h1s.length !== 1 || !h1s[0]) {
      fail(route.path, "H1", `esperado exatamente 1 <h1> não vazio no conteúdo, encontrou ${h1s.length}`);
    }
    // Mesmo com H1 inválido, continuar a registrar os demais problemas.
    const h1 = h1s[0] ?? "";
    const intro = structure.intro;

    if (route.path !== "/") {
      if (homeH1 && h1 === homeH1) fail(route.path, "H1", `usa o H1 fallback da homepage ("${homeH1}")`);
      if (intro.includes(LEGACY_FALLBACK_INTRO)) fail(route.path, "Introdução", "usa o parágrafo fallback da homepage");
    }
    if (!intro) fail(route.path, "Introdução", "sem primeiro parágrafo estático");

    const { meta } = structure;
    const expected = `${SITE}${route.path === "/" ? "/" : route.path}`;
    if (meta.canonicals.length !== 1) fail(route.path, "Canonical", `esperado exatamente 1 canonical no head, encontrou ${meta.canonicals.length}`);
    if (meta.canonicals[0] !== expected) fail(route.path, "Canonical", `canonical "${meta.canonicals[0]}" != self "${expected}"`);
    if (meta.robots.length !== 1 || !meta.robots[0]) fail(route.path, "Robots", "esperado exatamente 1 meta robots explícito no head");
    else if (/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(meta.robots[0])) fail(route.path, "Robots", "rota curada marcada noindex");
    for (const [label, values, limit, previous] of [
      ["title", meta.titles, 70, seenTitles],
      ["description", meta.descriptions, 170, seenDescriptions],
    ] as Array<[string, string[], number, Map<string, string>]>) {
      if (values.length !== 1 || !values[0]) {
        fail(route.path, "Metadados", `esperado exatamente 1 ${label} não vazio no head`);
        continue;
      }
      const value = values[0].replace(/\s+/g, " ").trim();
      if (/^(lovable app|lovable generated project)$/i.test(value) || value.length > limit) fail(route.path, "Metadados", `${label} inválido ou longo (${value.length} chars)`);
      const key = value.toLocaleLowerCase("pt-BR");
      if (previous.has(key)) fail(route.path, "Metadados", `${label} duplicado com ${previous.get(key)}`);
      else previous.set(key, route.path);
    }
    if (meta.ogUrls.length !== 1 || meta.ogUrls[0] !== expected) fail(route.path, "Metadados", "og:url ausente, duplicado ou divergente do canonical");

    const scripts = [...html.matchAll(
      /<script([^>]*)type=["']application\/ld\+json["']([^>]*)>([\s\S]*?)<\/script>/gi,
    )].map((m) => ({ attrs: `${m[1]} ${m[2]}`, body: m[3].trim() })).filter((s) => s.body);
    const blocks = scripts.map((s) => s.body);
    if (!blocks.length) fail(route.path, "JSON-LD", "sem JSON-LD estático");

    // Governança de slots: chave estável única por HTML (data-schema-key).
    const slotCount = new Map<string, number>();
    for (const s of scripts) {
      const slot = s.attrs.match(/data-schema-key=["']([^"']+)["']/)?.[1];
      if (!slot) { fail(route.path, "Slots", "JSON-LD estático sem data-schema-key (slot)"); continue; }
      slotCount.set(slot, (slotCount.get(slot) ?? 0) + 1);
    }
    for (const [slot, n] of slotCount) if (n > 1) fail(route.path, "Slots", `slot JSON-LD duplicado: ${slot} (${n}x)`);

    let hasBreadcrumb = route.path === "/";
    const idSeen = new Map<string, number>();
    const ID_REQUIRED = new Set(["BreadcrumbList", "Service", "WebPage", "AboutPage", "ContactPage", "LocalBusiness"]);
    for (const b of blocks) {
      let parsed: unknown;
      try { parsed = JSON.parse(b); } catch (e) { fail(route.path, "JSON-LD", `JSON-LD inválido: ${(e as Error).message}`); continue; }
      for (const type of invalidKnownSchemaTypes(parsed)) fail(route.path, "JSON-LD", `tipo Schema.org legado: ${type}`);
      const { nodes, errors } = jsonLdEntities(parsed);
      for (const error of errors) fail(route.path, "JSON-LD", error);
      if (JSON.stringify(parsed).includes("aggregateRating")) fail(route.path, "JSON-LD", "aggregateRating proibido");
      for (const node of nodes as Array<Record<string, unknown>>) {
        const types: string[] = jsonLdTypes(node);
        if (!types.length) fail(route.path, "JSON-LD", "JSON-LD sem @type válido");
        const id = typeof node["@id"] === "string" ? (node["@id"] as string) : "";
        if (id) idSeen.set(id, (idSeen.get(id) ?? 0) + 1);
        if (types.some((t) => ID_REQUIRED.has(t))) {
          if (!id) fail(route.path, "IDs", `entidade ${types[0]} sem @id estável`);
          else if (!id.startsWith(SITE) || !id.includes("#")) fail(route.path, "IDs", `@id fora do padrão canônico: ${id}`);
          else if (!/#(organization|website)$/.test(id) && !id.startsWith(`${expected}#`) && !(route.path === "/" && id.startsWith(`${SITE}/#`)) && !isSharedLocalBusiness(node, SITE, homeLocalBusiness)) {
            fail(route.path, "IDs", `@id "${id}" não é coerente com o canonical "${expected}"`);
          }
        }
        if (types.includes("BreadcrumbList")) {
          hasBreadcrumb = true;
          const items = node.itemListElement;
          if (!Array.isArray(items) || items.length === 0) {
            fail(route.path, "Breadcrumbs", "BreadcrumbList sem itemListElement válido");
            continue;
          }
          for (const [index, item] of items.entries()) {
            if (!item || typeof item !== "object") {
              fail(route.path, "Breadcrumbs", "BreadcrumbList contém item inválido");
              continue;
            }
            if (!breadcrumbDestinationPath(item, SITE, known, route.path, index === items.length - 1)) {
              const url = typeof item.item === "string" ? item.item : JSON.stringify(item.item ?? null);
              fail(route.path, "Breadcrumbs", `breadcrumb aponta para destino não canônico/fora do inventário: ${url}`);
            }
          }
        }
      }
    }
    if (!hasBreadcrumb) fail(route.path, "Breadcrumbs", "sem BreadcrumbList estático");
    for (const [dupId, n] of idSeen) {
      if (n > 1) fail(route.path, "IDs", `@id duplicado entre entidades JSON-LD: ${dupId} (${n}x)`);
    }


    // HTML SSR atual, com fallback explícito para o shell histórico.
    // O mínimo de três destinos distintos permanece inalterado.
    const internal = (structure.links as string[]).filter((destination) => known.has(destination));
    row.links = internal.length;
    for (const detail of inspectFaqParity(route.path, html).errors as string[]) fail(route.path, "FAQ", detail);
    if (internal.length < 3) fail(route.path, "Links contextuais", `links internos contextuais insuficientes (${internal.length})`);

    if (/\b1999\b/.test(html)) fail(route.path, "Metadados", "ano institucional 1999 presente no build final");

    const key = `${h1}||${intro}`;
    if (seen.has(key)) fail(route.path, "Introdução", `H1 + introdução idênticos a ${seen.get(key)}`);
    else seen.set(key, route.path);
  }

  const matrix = {
    total: routes.length,
    verified: [...rows.values()].filter((row) => row.verified).length,
    approved: [...rows.values()].filter((row) => row.verified && row.failures.length === 0).length,
    ssr,
    categories: Object.fromEntries(categories.map((category) => [
      category, [...rows.values()].filter((row) => row.failures.some((f) => f.category === category)).length,
    ])),
    routes: [...rows.values()],
  };
  mkdirSync("reports", { recursive: true });
  writeFileSync("reports/pipeline-seo-curated-matrix.json", `${JSON.stringify(matrix, null, 2)}\n`);
  console.log(`[seo-check curated] MATRIX ${JSON.stringify({ total: matrix.total, verified: matrix.verified, approved: matrix.approved, categories: matrix.categories })}`);
  if (failures.length) {
    console.error(`\n❌ [seo-check curated] ${failures.length} falha(s) em ${routes.length} rotas curadas:`);
    for (const f of failures) console.error(`   • ${f}`);
    console.error("");
    process.exit(1);
  }
  console.log(`✅ [seo-check curated] ${routes.length} rotas curadas OK — H1 único, canonical self, robots, JSON-LD estático e links internos.`);
}

const args = process.argv.slice(2);
if (args[0] === "--curated") await checkCurated(args[1] ?? "dist");
else if (args[0] === "--ssr") {
  const base = process.env.SSR_BASE_URL;
  if (!base) throw new Error("[seo-check] SSR_BASE_URL ausente");
  const url = new URL("/", base);
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`[seo-check] SSR retornou HTTP ${response.status}`);
  checkSingleHtml(url.href, await response.text());
}
else checkSingleFile(args[0] ?? "index.html");
