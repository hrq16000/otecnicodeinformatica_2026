#!/usr/bin/env node
/**
 * MONITORAMENTO AUTOMÁTICO DE INDEXAÇÃO (Google Search Console)
 *
 * Para cada URL prioritária liberada (P0, preços, pilares e artigos da onda 1):
 *   - lê o estado da URL no índice do Google (URL Inspection — somente leitura)
 *   - compara com o baseline anterior (reports/gsc-indexing-baseline.json)
 *   - alerta em queda de cobertura (URL indexada → não indexada / bloqueada)
 *
 * Uso:
 *   node scripts/monitor-gsc-indexing.mjs            # relatório + comparação
 *   node scripts/monitor-gsc-indexing.mjs --alert    # sai 1 se houver queda
 *   node scripts/monitor-gsc-indexing.mjs --save     # grava novo baseline
 *
 * Saídas: reports/gsc-indexing.json · reports/gsc-indexing.md
 */
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { priorityUrls } from "./lib/priority-urls.mjs";
import { resolveSite, inspectUrl } from "./lib/gsc-client.mjs";
import {
  observedIndexState,
  summarizeIndexingObservation,
} from "./lib/gsc-indexing-observation.mjs";

const ALERT = process.argv.includes("--alert");
const SAVE = process.argv.includes("--save");
const BASELINE = "reports/gsc-indexing-baseline.json";

const urls = priorityUrls();
mkdirSync("reports", { recursive: true });

let site = null;
try {
  site = await resolveSite(urls[0].url);
} catch {
  console.error("[monitor-indexing] UNKNOWN GSC_UNAVAILABLE");
}

const results = [];
for (const item of urls) {
  try {
    if (!site) throw new Error("GSC_UNAVAILABLE");
    const state = await inspectUrl(site, item.url);
    const indexed = observedIndexState(state);
    results.push({
      ...item,
      ...state,
      indexed,
      error: indexed === null ? "GSC_INSPECTION_UNAVAILABLE" : null,
    });
  } catch {
    results.push({
      ...item,
      verdict: "UNKNOWN",
      indexed: null,
      error: "GSC_INSPECTION_UNAVAILABLE",
    });
  }
}

const previous = existsSync(BASELINE)
  ? JSON.parse(readFileSync(BASELINE, "utf8"))
  : null;
const observation = summarizeIndexingObservation(results, previous);
const { regressions } = observation;
const notIndexed = results.filter((r) => r.indexed === false);
const prevCoverage = previous?.coverage ?? null;

const report = {
  generatedAt: new Date().toISOString(),
  site,
  gscStatus: observation.status,
  observed: observation.observed,
  unknown: observation.unknown,
  coverage: observation.coverage,
  previousCoverage: prevCoverage,
  total: results.length,
  indexed: observation.indexed,
  regressions: regressions.map((r) => r.path),
  results,
};

writeFileSync("reports/gsc-indexing.json", JSON.stringify(report, null, 2));
writeFileSync(
  "reports/gsc-indexing.md",
  [
    `# Indexação — URLs prioritárias`,
    ``,
    `- Propriedade: \`${site ?? "indisponível"}\``,
    `- GSC: ${report.gscStatus}; ${report.observed}/${report.total} estados observados; ${report.unknown} desconhecidos.`,
    `- Gerado em: ${report.generatedAt}`,
    (report.coverage == null
      ? "- Cobertura: desconhecida (não equivale a zero)."
      : `- Cobertura: **${report.coverage}%** (${report.indexed}/${report.total})`) +
      (prevCoverage === null ? "" : ` · anterior: ${prevCoverage}%`),
    ``,
    `| Grupo | URL | Verdict | Cobertura | Canônico Google | Último rastreio |`,
    `| --- | --- | --- | --- | --- | --- |`,
    ...results.map(
      (r) =>
        `| ${r.group} | ${r.path} | ${r.verdict} | ${r.coverageState} | ${r.googleCanonical ?? "—"} | ${r.lastCrawlTime ?? "—"} |`,
    ),
    ``,
    regressions.length
      ? `## ⚠️ Quedas de cobertura\n\n${regressions.map((r) => `- ${r.path} → ${r.coverageState}`).join("\n")}`
      : `Sem quedas de cobertura comprovadas nos estados observados.`,
  ].join("\n"),
);

/**
 * Espelho público e enxuto para o painel /admin (Rodada 8B).
 * Sem token, sem PII: apenas path, família de URL, verdict e cobertura.
 * Famílias acompanhadas: service_city · neighborhood · problem · other.
 */
function familia(path) {
  if (/^\/problemas\//.test(path)) return "problem";
  if (/^\/servicos\/[^/]+\/[^/]+/.test(path)) return "service_city";
  if (
    /^\/bairros\//.test(path) ||
    /-(bairro|batel|portao|boqueirao)\b/.test(path)
  )
    return "neighborhood";
  return "other";
}

if (report.gscStatus === "OBSERVED")
  writeFileSync(
    "public/indexing-status.json",
    `${JSON.stringify(
      {
        generatedAt: report.generatedAt,
        coverage: report.coverage,
        previousCoverage: report.previousCoverage,
        regressions: report.regressions,
        urls: results.map((r) => ({
          path: r.path,
          family: familia(r.path),
          verdict: r.verdict,
          coverageState: r.coverageState ?? null,
          indexed: r.indexed,
          lastCrawlTime: r.lastCrawlTime ?? null,
        })),
      },
      null,
      2,
    )}\n`,
  );

console.log(
  report.coverage == null
    ? `Cobertura desconhecida: ${report.unknown} URL(s) sem observação`
    : `Cobertura: ${report.coverage}% (${report.indexed}/${report.total})`,
);
if (notIndexed.length) {
  console.log("Não indexadas:");
  for (const r of notIndexed)
    console.log(`  · ${r.path} → ${r.error ?? r.coverageState}`);
}

if (report.gscStatus === "OBSERVED" && (SAVE || !previous)) {
  writeFileSync(BASELINE, JSON.stringify(report, null, 2));
  console.log(`Baseline gravado em ${BASELINE}.`);
}

if (regressions.length && ALERT) {
  console.error(
    `\n✖ ALERTA: ${regressions.length} URL(s) prioritária(s) perderam indexação.`,
  );
  process.exit(1);
}
if (report.gscStatus !== "OBSERVED") {
  console.error(
    `[monitor-indexing] ${report.gscStatus}: GSC_INCOMPLETE — baseline e espelho público preservados`,
  );
  process.exitCode = 1;
} else {
  console.log("✔ Monitoramento de indexação concluído.");
}
