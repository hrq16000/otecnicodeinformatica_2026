// Pós-build: gera o manifesto de rotas, o arquivo de redirects do host e a
// página 404 estática. Executado automaticamente no `postbuild`.
//
// Saídas:
//   dist/route-manifest.json  → contrato único consumido por servidor/gates/testes
//   dist/_redirects           → aliases 301 + rotas válidas 200 + catch-all 404
//   dist/404.html             → resposta 404 sem conteúdo, canonical ou schema da home

import { promises as fs } from "node:fs";
import path from "node:path";
import { buildRouteManifest } from "./lib/route-manifest.mjs";
import { renderRecoveryPage } from "../src/lib/error-recovery.mjs";
import { BASE_URL, WHATSAPP_NUMBER } from "./lib/site-env.mjs";

const DIST = path.resolve(process.argv[2] || "dist");

function buildRedirectsFile(manifest) {
  const lines = [
    "# GERADO AUTOMATICAMENTE por scripts/generate-route-manifest.mjs — não editar à mão.",
    "# Ordem: aliases 301 → rotas válidas 200 (SPA) → catch-all 404.",
    "",
    "# ── B. Aliases legítimos (301, salto único) ──",
  ];
  for (const r of manifest.redirects)
    lines.push(`${r.from}    ${r.to}    301!`);
  lines.push(
    "",
    "# ── A/C. Rotas públicas válidas e administrativas (SPA fallback 200) ──",
  );
  for (const p of manifest.validExact) lines.push(`${p}    /index.html    200`);
  for (const p of manifest.validPatterns)
    lines.push(`${p}    /index.html    200`);
  lines.push(
    "",
    "# ── D. Qualquer outra URL: 404 real ──",
    "/*    /404.html    404",
    "",
  );
  return lines.join("\n");
}

async function main() {
  const manifest = await buildRouteManifest({ distDir: DIST });

  await fs.writeFile(
    path.join(DIST, "route-manifest.json"),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  await fs.writeFile(
    path.join(DIST, "_redirects"),
    buildRedirectsFile(manifest),
  );

  await fs.writeFile(
    path.join(DIST, "404.html"),
    renderRecoveryPage("notFound", {
      baseUrl: BASE_URL,
      whatsappNumber: WHATSAPP_NUMBER,
    }),
  );

  console.log(
    `[route-manifest] ${manifest.counts.validExact} rotas exatas, ${manifest.counts.validPatterns} padrões, ` +
      `${manifest.counts.redirects} redirects, ${manifest.counts.prerendered} páginas estáticas.`,
  );
  console.log(
    "[route-manifest] dist/route-manifest.json, dist/_redirects e dist/404.html emitidos.",
  );
}

main().catch((err) => {
  console.error("[route-manifest] falhou:", err);
  process.exit(1);
});
