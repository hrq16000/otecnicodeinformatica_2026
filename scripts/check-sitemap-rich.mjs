#!/usr/bin/env node
/**
 * GATE — check:sitemap-rich
 *
 * Governança de SEO programático: o sitemap só pode anunciar páginas com
 * conteúdo aprofundado (contentStatus === "RICH"). Páginas SHALLOW existem,
 * respondem 200 e são linkadas internamente, mas renderizam `noindex` e
 * NUNCA entram no sitemap.
 *
 * Falha o build quando:
 *  1) Um bairro anunciado no sitemap não é RICH pela política central.
 *  2) Um bairro RICH ficou de fora do sitemap (perda de cobertura silenciosa).
 *  3) Um serviço curado não existe em servicosCore.ts (URL fantasma).
 *
 * Fonte única: scripts/lib/local-index-policy.mjs (mesmo JSON que o runtime
 * consome em src/lib/localIndexPolicy.json), portanto gate e app não podem
 * divergir por construção.
 */
import fs from "node:fs";
import path from "node:path";
import { BAIRROS, SERVICOS } from "./lib/curated-urls.mjs";
import { BAIRROS_ANCORA } from "./lib/local-index-policy.mjs";

const errors = [];

const noSitemap = BAIRROS.map((e) => e.path.replace("/bairros/", ""));
const rich = [...BAIRROS_ANCORA];

// 1 — nada SHALLOW no sitemap
for (const slug of noSitemap) {
  if (!rich.includes(slug)) {
    errors.push(`Bairro SHALLOW anunciado no sitemap: /bairros/${slug}`);
  }
}

// 2 — nenhum RICH esquecido fora do sitemap
for (const slug of rich) {
  if (!noSitemap.includes(slug)) {
    errors.push(`Bairro RICH ausente do sitemap: /bairros/${slug}`);
  }
}

// 3 — todo serviço curado precisa corresponder a uma página real.
// Serviços no formato /servicos/:slug vivem em SERVICOS_CORE. Algumas páginas
// comerciais independentes (ex.: conserto de impressora) têm componente próprio
// e são registradas em legacyRouteElements.tsx; elas também são páginas válidas.
const core = fs.readFileSync("src/lib/servicosCore.ts", "utf8");
const coreSlugs = new Set(
  [...core.matchAll(/^ {2}"?([a-z0-9-]+)"?:\s*\{/gm)].map((m) => m[1]),
);
const routeRegistry = fs.readFileSync("src/legacyRouteElements.tsx", "utf8");

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\// 3 — todo serviço curado precisa existir em servicosCore.ts
const core = fs.readFileSync("src/lib/servicosCore.ts", "utf8");
const coreSlugs = new Set(
  [...core.matchAll(/^ {2}"?([a-z0-9-]+)"?:\s*\{/gm)].map((m) => m[1]),
);
for (const { path } of SERVICOS) {
  const slug = path.replace("/servicos/", "");
  if (!coreSlugs.has(slug)) {
    errors.push(`Serviço no sitemap sem página em servicosCore.ts: ${path}`);
  }
}");
}

function hasDedicatedIndexablePage(routePath) {
  const routePattern = new RegExp(
    `["']${escapeRegExp(routePath)}["']\\s*:\\s*\\(\\)\\s*=>\\s*<([A-Z][A-Za-z0-9]*)\\s*\\/>`,
  );
  const routeMatch = routeRegistry.match(routePattern);
  if (!routeMatch) return false;

  const componentName = routeMatch[1];
  const importPattern = new RegExp(
    `const\\s+${componentName}\\s*=\\s*lazyPagina\\(\\(\\)\\s*=>\\s*import\\(["']([^"']+)["']\\)\\)`,
  );
  const importMatch = routeRegistry.match(importPattern);
  if (!importMatch) return false;

  const modulePath = path.resolve("src", importMatch[1]);
  const candidates = [
    modulePath,
    ...[".tsx", ".ts", ".jsx", ".js"].map((extension) => modulePath + extension),
    ...["index.tsx", "index.ts", "index.jsx", "index.js"].map((file) => path.join(modulePath, file)),
  ];
  const sourcePath = candidates.find((candidate) => fs.existsSync(candidate));
  if (!sourcePath) return false;

  const pageSource = fs.readFileSync(sourcePath, "utf8");
  const seoTag = pageSource.match(/<PageSEO\\b[\\s\\S]*?\\/>/);
  return (
    pageSource.includes(`const PATH = "${routePath}"`) &&
    seoTag !== null &&
    /\\bpath=\\{PATH\\}/.test(seoTag[0]) &&
    !/\\bnoindex(?:\\s|=|>)/.test(seoTag[0])
  );
}

for (const { path: routePath } of SERVICOS) {
  const slug = routePath.replace(/^\\/servicos\\//, "");
  if (!coreSlugs.has(slug) && !hasDedicatedIndexablePage(routePath)) {
    errors.push(`Serviço no sitemap sem página indexável registrada: ${routePath}`);
  }
}

if (errors.length) {
  console.error("❌ check:sitemap-rich falhou:\n" + errors.map((e) => ` - ${e}`).join("\n"));
  process.exit(1);
}
console.log(
  `✅ check:sitemap-rich — ${noSitemap.length} bairros RICH e ${SERVICOS.length} serviços curados, zero SHALLOW anunciado.`,
);
