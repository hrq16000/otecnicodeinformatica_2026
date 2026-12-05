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
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
// @ts-expect-error - harness SSR compartilhado sem tipos
import { prepararSsr, abortarSeBloqueado, htmlDaRota } from "./lib/ssr-harness.mjs";
// @ts-expect-error - módulo .mjs sem tipos (fonte única do sitemap indexável)
import { CURATED_PATHS } from "./lib/curated-urls.mjs";
// @ts-expect-error - módulo .mjs sem tipos (fonte única de domínio do remix)
import { BASE_URL } from "./lib/site-env.mjs";
// @ts-expect-error - módulo .mjs sem tipos (extração estrutural de HTML)
import { inspectCuratedContent } from "./lib/curated-context-links.mjs";
// @ts-expect-error - módulo .mjs sem tipos (entidades e identidade JSON-LD)
import { jsonLdEntities, jsonLdTypes, sharedHomeLocalBusiness, isSharedLocalBusiness, breadcrumbDestinationPath, invalidKnownSchemaTypes } from "./lib/curated-jsonld.mjs";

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
  await prepararSsr(paths, { dist: resolve(distDir) });
  abortarSeBloqueado("seo-check curated");
  const routes = paths.map((path) => ({ path }));
  const seen = new Map<string, string>();
  const seenTitles = new Map<string, string>();
  const seenDescriptions = new Map<string, string>();
  // H1 real da home no build atual — nenhuma rota interna pode repeti-lo.
  const homeHtml = htmlDaRota("/") ?? "";
  const homeH1 = inspectCuratedContent(homeHtml).h1s[0] ?? "";
  const homeLocalBusiness = sharedHomeLocalBusiness(homeHtml, SITE);
  const failures: string[] = [];
  const fail = (p: string, msg: string) => failures.push(`${p} → ${msg}`);

  // JSDOM já fecha cada Window; no Bun, coletar os DOMs descartados entre
  // lotes evita que uma auditoria completa cresça até o limite de memória.
  // Nenhuma rota é pulada e o modo Node não depende deste recurso.
  const runtime = globalThis as typeof globalThis & { Bun?: { gc: (sync: boolean) => void } };
  for (const [index, route] of routes.entries()) {
    if (index > 0 && index % 16 === 0) runtime.Bun?.gc(true);
    const html = htmlDaRota(route.path);
    if (!html) { fail(route.path, "HTML SSR não verificável"); continue; }

    const structure = inspectCuratedContent(html, { pagePath: route.path });
    if (!structure.hasContent || structure.mainCount !== 1) fail(route.path, "main/conteúdo estrutural ausente ou ambíguo");
    for (const id of structure.duplicateIds) fail(route.path, `id HTML duplicado: ${id}`);
    const h1s = structure.h1s;
    if (structure.visibleH1Count !== 1) fail(route.path, `esperado um H1 visível na página, encontrou ${structure.visibleH1Count}`);
    if (h1s.length !== 1 || !h1s[0]) {
      fail(route.path, `esperado exatamente 1 <h1> não vazio no conteúdo, encontrou ${h1s.length}`);
    }
    // Mesmo com H1 inválido, continuar a registrar os demais problemas.
    const h1 = h1s[0] ?? "";
    const intro = structure.intro;

    if (route.path !== "/") {
      if (homeH1 && h1 === homeH1) fail(route.path, `usa o H1 fallback da homepage ("${homeH1}")`);
      if (intro.includes(LEGACY_FALLBACK_INTRO)) fail(route.path, "usa o parágrafo fallback da homepage");
    }
    if (!intro) fail(route.path, "sem primeiro parágrafo estático");

    const { meta } = structure;
    const expected = `${SITE}${route.path === "/" ? "/" : route.path}`;
    if (meta.canonicals.length !== 1) fail(route.path, `esperado exatamente 1 canonical no head, encontrou ${meta.canonicals.length}`);
    if (meta.canonicals[0] !== expected) fail(route.path, `canonical "${meta.canonicals[0]}" != self "${expected}"`);
    if (meta.robots.length !== 1 || !meta.robots[0]) fail(route.path, "esperado exatamente 1 meta robots explícito no head");
    else if (/(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(meta.robots[0])) fail(route.path, "rota curada marcada noindex");
    for (const [label, values, limit, previous] of [
      ["title", meta.titles, 70, seenTitles],
      ["description", meta.descriptions, 170, seenDescriptions],
    ] as Array<[string, string[], number, Map<string, string>]>) {
      if (values.length !== 1 || !values[0]) {
        fail(route.path, `esperado exatamente 1 ${label} não vazio no head`);
        continue;
      }
      const value = values[0].replace(/\s+/g, " ").trim();
      if (/^(lovable app|lovable generated project)$/i.test(value) || value.length > limit) fail(route.path, `${label} inválido ou longo (${value.length} chars)`);
      const key = value.toLocaleLowerCase("pt-BR");
      if (previous.has(key)) fail(route.path, `${label} duplicado com ${previous.get(key)}`);
      else previous.set(key, route.path);
    }
    if (meta.ogUrls.length !== 1 || meta.ogUrls[0] !== expected) fail(route.path, "og:url ausente, duplicado ou divergente do canonical");

    const scripts = [...html.matchAll(
      /<script([^>]*)type=["']application\/ld\+json["']([^>]*)>([\s\S]*?)<\/script>/gi,
    )].map((m) => ({ attrs: `${m[1]} ${m[2]}`, body: m[3].trim() })).filter((s) => s.body);
    const blocks = scripts.map((s) => s.body);
    if (!blocks.length) fail(route.path, "sem JSON-LD estático");

    // Governança de slots: chave estável única por HTML (data-schema-key).
    const slotCount = new Map<string, number>();
    for (const s of scripts) {
      const slot = s.attrs.match(/data-schema-key=["']([^"']+)["']/)?.[1];
      if (!slot) { fail(route.path, "JSON-LD estático sem data-schema-key (slot)"); continue; }
      slotCount.set(slot, (slotCount.get(slot) ?? 0) + 1);
    }
    for (const [slot, n] of slotCount) if (n > 1) fail(route.path, `slot JSON-LD duplicado: ${slot} (${n}x)`);

    let hasBreadcrumb = route.path === "/";
    const idSeen = new Map<string, number>();
    const ID_REQUIRED = new Set(["BreadcrumbList", "Service", "WebPage", "AboutPage", "ContactPage", "LocalBusiness"]);
    for (const b of blocks) {
      let parsed: unknown;
      try { parsed = JSON.parse(b); } catch (e) { fail(route.path, `JSON-LD inválido: ${(e as Error).message}`); continue; }
      for (const type of invalidKnownSchemaTypes(parsed)) fail(route.path, `tipo Schema.org legado: ${type}`);
      const { nodes, errors } = jsonLdEntities(parsed);
      for (const error of errors) fail(route.path, error);
      if (JSON.stringify(parsed).includes("aggregateRating")) fail(route.path, "aggregateRating proibido");
      for (const node of nodes as Array<Record<string, unknown>>) {
        const types: string[] = jsonLdTypes(node);
        if (!types.length) fail(route.path, "JSON-LD sem @type válido");
        const id = typeof node["@id"] === "string" ? (node["@id"] as string) : "";
        if (id) idSeen.set(id, (idSeen.get(id) ?? 0) + 1);
        if (types.some((t) => ID_REQUIRED.has(t))) {
          if (!id) fail(route.path, `entidade ${types[0]} sem @id estável`);
          else if (!id.startsWith(SITE) || !id.includes("#")) fail(route.path, `@id fora do padrão canônico: ${id}`);
          else if (!/#(organization|website)$/.test(id) && !id.startsWith(`${expected}#`) && !(route.path === "/" && id.startsWith(`${SITE}/#`)) && !isSharedLocalBusiness(node, SITE, homeLocalBusiness)) {
            fail(route.path, `@id "${id}" não é coerente com o canonical "${expected}"`);
          }
        }
        if (types.includes("BreadcrumbList")) {
          hasBreadcrumb = true;
          const items = node.itemListElement;
          if (!Array.isArray(items) || items.length === 0) {
            fail(route.path, "BreadcrumbList sem itemListElement válido");
            continue;
          }
          for (const [index, item] of items.entries()) {
            if (!item || typeof item !== "object") {
              fail(route.path, "BreadcrumbList contém item inválido");
              continue;
            }
            if (!breadcrumbDestinationPath(item, SITE, known, route.path, index === items.length - 1)) {
              const url = typeof item.item === "string" ? item.item : JSON.stringify(item.item ?? null);
              fail(route.path, `breadcrumb aponta para destino não canônico/fora do inventário: ${url}`);
            }
          }
        }
      }
    }
    if (!hasBreadcrumb) fail(route.path, "sem BreadcrumbList estático");
    for (const [dupId, n] of idSeen) {
      if (n > 1) fail(route.path, `@id duplicado entre entidades JSON-LD: ${dupId} (${n}x)`);
    }


    // HTML SSR atual, com fallback explícito para o shell histórico.
    // O mínimo de três destinos distintos permanece inalterado.
    const internal = (structure.links as string[]).filter((destination) => known.has(destination));
    if (internal.length < 3) fail(route.path, `links internos contextuais insuficientes (${internal.length})`);

    if (/\b1999\b/.test(html)) fail(route.path, "ano institucional 1999 presente no build final");

    const key = `${h1}||${intro}`;
    if (seen.has(key)) fail(route.path, `H1 + introdução idênticos a ${seen.get(key)}`);
    else seen.set(key, route.path);
  }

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
