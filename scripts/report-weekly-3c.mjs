#!/usr/bin/env node
/**
 * RELATÓRIO SEMANAL — RODADA 3C (5 páginas)
 *
 * Para cada página aprofundada na segunda onda editorial:
 *   - impressões, cliques, CTR e posição média (últimos 7 dias fechados)
 *   - variação WoW contra os 7 dias anteriores
 *   - estado de indexação no índice do Google (URL Inspection, somente leitura)
 *   - consultas que já trazem impressão para a página
 *   - erros de acesso detectados na borda (HTTP != 200 ou redirect)
 *
 * Uso:
 *   node scripts/report-weekly-3c.mjs           # relatório
 *   node scripts/report-weekly-3c.mjs --alert   # sai 1 se houver erro/queda
 *
 * Saídas: reports/weekly-3c.json · reports/weekly-3c.md
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { wave3cUrls } from "./lib/priority-urls.mjs";
import {
  resolveSite,
  searchAnalytics,
  inspectUrl,
  dayOffset,
} from "./lib/gsc-client.mjs";

const ALERT = process.argv.includes("--alert");
mkdirSync("reports", { recursive: true });

const urls = wave3cUrls();
let site = null;
let gscAvailable = false;
let sourcePartial = false;
const current = { start: dayOffset(-9), end: dayOffset(-3) };
const previous = { start: dayOffset(-16), end: dayOffset(-10) };

const byPage = async (range) => {
  const rows = await searchAnalytics(site, {
    startDate: range.start,
    endDate: range.end,
    dimensions: ["page"],
    rowLimit: 1000,
  });
  return new Map(rows.map((r) => [r.keys[0], r]));
};

const queriesFor = async (url) => {
  const rows = await searchAnalytics(site, {
    startDate: current.start,
    endDate: current.end,
    dimensions: ["query"],
    dimensionFilterGroups: [
      { filters: [{ dimension: "page", operator: "equals", expression: url }] },
    ],
    rowLimit: 10,
  });
  return rows.map((r) => ({
    query: r.keys[0],
    clicks: r.clicks,
    impressions: r.impressions,
    position: r.position == null ? null : Number(r.position.toFixed(1)),
  }));
};

const m = (row) => ({
  clicks: row?.clicks ?? null,
  impressions: row?.impressions ?? null,
  ctr: row?.ctr == null ? null : Number((row.ctr * 100).toFixed(2)),
  position: row?.position ? Number(row.position.toFixed(1)) : null,
});

let now = new Map();
let before = new Map();
try {
  site = await resolveSite(urls[0].url);
  [now, before] = await Promise.all([byPage(current), byPage(previous)]);
  gscAvailable = true;
} catch {
  console.error("[weekly-3c] UNKNOWN GSC_UNAVAILABLE — HTTP independente");
}
const delta = (a, b) => (a == null || b == null ? null : a - b);
const display = (value) => value ?? "—";
const signed = (value) =>
  value == null ? "—" : `${value >= 0 ? "+" : ""}${value}`;

const rows = [];
for (const { path, url } of urls) {
  const a = m(now.get(url));
  const b = m(before.get(url));

  let http = null;
  let redirect = null;
  try {
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    http = res.status;
    redirect = res.headers.get("location");
  } catch {
    http = "HTTP_UNAVAILABLE";
  }

  let index = {
    verdict: "UNKNOWN",
    coverageState: null,
    error: "GSC_UNAVAILABLE",
  };
  let queries = null;
  if (gscAvailable) {
    try {
      index = await inspectUrl(site, url);
      if (
        ["ERROR", "UNKNOWN", "VERDICT_UNSPECIFIED"].includes(index.verdict) ||
        index.error
      ) {
        index = {
          verdict: "UNKNOWN",
          coverageState: null,
          error: "GSC_INSPECTION_UNAVAILABLE",
        };
        sourcePartial = true;
      }
    } catch {
      sourcePartial = true;
      index = {
        verdict: "UNKNOWN",
        coverageState: null,
        error: "GSC_INSPECTION_UNAVAILABLE",
      };
    }
    try {
      queries = await queriesFor(url);
    } catch {
      sourcePartial = true;
    }
  }

  rows.push({
    path,
    url,
    http,
    redirect,
    index: {
      verdict: index.verdict,
      coverageState: index.coverageState ?? null,
      error: index.error ?? null,
    },
    current: a,
    previous: b,
    delta: {
      clicks: delta(a.clicks, b.clicks),
      impressions: delta(a.impressions, b.impressions),
      ctr:
        a.ctr != null && b.ctr != null
          ? Number((a.ctr - b.ctr).toFixed(2))
          : null,
      position:
        a.position != null && b.position != null
          ? Number((a.position - b.position).toFixed(1))
          : null,
    },
    queries,
  });
}

const problems = rows.filter(
  (r) =>
    r.http !== 200 ||
    (r.index.verdict !== "PASS" && r.index.verdict !== "UNKNOWN") ||
    (r.delta.impressions != null &&
      r.delta.impressions < -0.3 * r.previous.impressions),
);

const report = {
  gscStatus: !gscAvailable ? "UNKNOWN" : sourcePartial ? "PARTIAL" : "OBSERVED",
  generatedAt: new Date().toISOString(),
  site,
  window: { current, previous },
  totals: {
    clicks: rows.every((r) => r.current.clicks != null)
      ? rows.reduce((s, r) => s + r.current.clicks, 0)
      : null,
    impressions: rows.every((r) => r.current.impressions != null)
      ? rows.reduce((s, r) => s + r.current.impressions, 0)
      : null,
  },
  rows,
  problems: problems.map((r) => ({
    path: r.path,
    http: r.http,
    verdict: r.index.verdict,
    coverageState: r.index.coverageState,
  })),
};
writeFileSync("reports/weekly-3c.json", JSON.stringify(report, null, 2));

const md = [
  "# Relatório semanal — Rodada 3C",
  "",
  `GSC: ${report.gscStatus}. Dados ausentes não equivalem a zero, falha HTTP ou desindexação.`,
  `Propriedade: \`${site ?? "indisponível"}\` · janela ${current.start} → ${current.end} (WoW vs ${previous.start} → ${previous.end})`,
  "",
  "| Página | HTTP | Índice | Impr. | Δ | Cliques | Δ | CTR | Posição |",
  "| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |",
  ...rows.map(
    (r) =>
      `| ${r.path} | ${r.http} | ${r.index.coverageState ?? r.index.verdict} | ${display(r.current.impressions)} | ${signed(r.delta.impressions)} | ${display(r.current.clicks)} | ${signed(r.delta.clicks)} | ${r.current.ctr == null ? "—" : `${r.current.ctr}%`} | ${r.current.position ?? "—"} |`,
  ),
  "",
  "## Consultas por página",
  ...rows.flatMap((r) => [
    "",
    `### ${r.path}`,
    r.queries == null
      ? "- consultas desconhecidas (GSC indisponível)"
      : r.queries.length
        ? r.queries
            .map(
              (q) =>
                `- ${q.query} — ${q.impressions} impr., ${q.clicks} cliques, pos. ${q.position}`,
            )
            .join("\n")
        : "- sem consultas com dados reportados na janela",
  ]),
  "",
  problems.length
    ? `## Atenção\n${problems.map((p) => `- ${p.path}: HTTP ${p.http} · índice ${p.coverageState ?? p.verdict}`).join("\n")}`
    : "## Atenção\n- nenhum problema observado nas fontes disponíveis; cobertura desconhecida não é aprovação",
  "",
].join("\n");
writeFileSync("reports/weekly-3c.md", md);

console.log(md);
if (ALERT && (problems.length || !gscAvailable || sourcePartial))
  process.exit(1);
