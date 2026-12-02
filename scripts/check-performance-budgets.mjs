#!/usr/bin/env node
/**
 * Orçamento de performance por rota e dispositivo.
 * Compara a mediana das execuções, igual à agregação padrão do Lighthouse CI.
 * Outliers individuais continuam visíveis como warnings; não alteram os limites.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { evaluatePerformanceBudgets } from "./lib/performance-budgets.mjs";

const DIRS = [".lighthouseci", ".lighthouseci-mobile"];
const BUDGET = {
  maxFcp: 2200,
  maxLcp: 3500,
  maxCls: 0.1,
  maxTtfb: 800,
  minA11y: 0.9,
  maxTbt: 350,
  maxInp: 200,
};

const groups = new Map();
for (const dir of DIRS) {
  if (!existsSync(dir)) continue;
  const device = dir.includes("mobile") ? "mobile" : "desktop";
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
    let report;
    try {
      report = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
    } catch {
      continue;
    }
    if (!report.audits) continue;
    const displayedUrl = report.finalDisplayedUrl || report.finalUrl || report.requestedUrl;
    if (!displayedUrl) continue;
    const route = new URL(displayedUrl).pathname;
    const key = device + " " + route;
    const group = groups.get(key) || [];
    group.push(report);
    groups.set(key, group);
  }
}

if (!groups.size) {
  console.error("Performance budgets: nenhum relatório Lighthouse atual encontrado em " + DIRS.join(", ") + ".");
  process.exit(1);
}

const result = evaluatePerformanceBudgets(
  [...groups.entries()].map(([key, reports]) => ({ key, reports })),
  BUDGET,
);

if (result.warnings.length) {
  console.warn("Performance budget warnings — outliers individuais; mediana dentro do limite:");
  result.warnings.forEach((warning) => console.warn("  • " + warning));
}

if (result.failures.length) {
  console.error("Performance budget FAIL — " + result.failures.length + " violação(ões) pela mediana:");
  result.failures.forEach((failure) => console.error("  • " + failure));
  process.exit(1);
}

console.log(
  "Performance budgets OK — " + result.checkedReports + " relatórios em " +
  result.checkedGroups + " grupos rota/dispositivo; mediana por grupo. " +
  "Limites mantidos: FCP≤2200ms, LCP≤3500ms, CLS≤0.10, TTFB≤800ms, " +
  "A11y≥90%, TBT≤350ms, INP≤200ms.",
);
