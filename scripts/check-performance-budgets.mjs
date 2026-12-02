import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

// Gate de Core Web Vitals + acessibilidade sobre relatórios Lighthouse CI.
// LCP e TBT usam a mediana das três execuções por rota/perfil para não reprovar
// por um único outlier de simulação/cold start. Os outliers continuam visíveis
// como warnings; os limites absolutos não são alterados.
const dirs = [".lighthouseci", ".lighthouseci-mobile"];
const EXPECTED_RUNS = 3;
const maxFcp = Number(process.env.PERF_BUDGET_FCP_MS || 2200);
const maxLcp = Number(process.env.PERF_BUDGET_LCP_MS || 3500);
const maxCls = Number(process.env.PERF_BUDGET_CLS || 0.1);
const maxTtfb = Number(process.env.PERF_BUDGET_TTFB_MS || 800);
const minA11y = Number(process.env.PERF_BUDGET_A11Y || 0.9);
const maxTbt = Number(process.env.PERF_BUDGET_TBT_MS || 350);
const maxInp = Number(process.env.PERF_BUDGET_INP_MS || 200);

const numeric = (audit) => Math.round(audit?.numericValue || 0);
const median = (values) => {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : Math.round((sorted[middle - 1] + sorted[middle]) / 2);
};

const groups = new Map();
const failures = [];
const warnings = [];
let checked = 0;

for (const dir of dirs) {
  if (!existsSync(dir)) continue;
  // LHCI grava report.json; lhr-*.json são cópias brutas duplicadas.
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".report.json"))) {
    const report = JSON.parse(readFileSync(join(dir, file), "utf8"));
    if (!report.audits) continue;

    const formFactor = ["desktop", "mobile"].includes(report.configSettings?.formFactor)
      ? report.configSettings.formFactor
      : dir.includes("mobile") ? "mobile" : "desktop";
    const requestedUrl = report.requestedUrl || report.finalDisplayedUrl || report.finalUrl || file;
    let route = requestedUrl;
    try {
      route = new URL(requestedUrl).pathname || "/";
    } catch {
      // Mantém o identificador original quando a URL não é absoluta.
    }
    const key = formFactor + " " + route;

    const fcp = numeric(report.audits["first-contentful-paint"]);
    const lcp = numeric(report.audits["largest-contentful-paint"]);
    const cls = report.audits["cumulative-layout-shift"]?.numericValue ?? 0;
    const ttfb = numeric(report.audits["server-response-time"]);
    const a11y = report.categories?.accessibility?.score;
    const tbt = numeric(report.audits["total-blocking-time"]);
    const inpAudit =
      report.audits["interaction-to-next-paint"] ??
      report.audits["experimental-interaction-to-next-paint"];
    const inp = typeof inpAudit?.numericValue === "number" ? Math.round(inpAudit.numericValue) : null;

    checked++;
    if (fcp > maxFcp) failures.push(file + ": FCP " + fcp + "ms > " + maxFcp + "ms");
    if (cls > maxCls) failures.push(file + ": CLS " + cls.toFixed(3) + " > " + maxCls);
    if (ttfb > maxTtfb) failures.push(file + ": TTFB " + ttfb + "ms > " + maxTtfb + "ms");
    if (inp !== null && inp > maxInp) failures.push(file + ": INP " + inp + "ms > " + maxInp + "ms");
    if (typeof a11y === "number" && a11y < minA11y) {
      failures.push(file + ": acessibilidade " + a11y.toFixed(2) + " < " + minA11y);
    }

    const samples = groups.get(key) || [];
    samples.push({ file, lcp, tbt });
    groups.set(key, samples);
  }
}

if (!checked) {
  console.error("Performance budgets: nenhum relatório Lighthouse atual encontrado (rode lh:all antes).");
  process.exit(1);
}

for (const [key, samples] of groups) {
  if (samples.length !== EXPECTED_RUNS) {
    failures.push(key + ": " + samples.length + "/" + EXPECTED_RUNS + " execuções Lighthouse; esperado exatamente " + EXPECTED_RUNS);
  }

  const lcpMedian = median(samples.map((sample) => sample.lcp)) ?? 0;
  const lcpMax = Math.max(...samples.map((sample) => sample.lcp));
  if (lcpMedian > maxLcp) {
    failures.push(key + ": mediana LCP " + lcpMedian + "ms > " + maxLcp + "ms");
  } else if (lcpMax > maxLcp) {
    const outliers = samples.filter((sample) => sample.lcp > maxLcp)
      .map((sample) => sample.file + "=" + sample.lcp + "ms").join(", ");
    warnings.push(key + ": LCP isolado acima do teto (" + outliers + "); mediana " + lcpMedian + "ms");
  }

  const tbtMedian = median(samples.map((sample) => sample.tbt)) ?? 0;
  const tbtMax = Math.max(...samples.map((sample) => sample.tbt));
  if (tbtMedian > maxTbt) {
    failures.push(key + ": mediana TBT " + tbtMedian + "ms > " + maxTbt + "ms");
  } else if (tbtMax > maxTbt) {
    const outliers = samples.filter((sample) => sample.tbt > maxTbt)
      .map((sample) => sample.file + "=" + sample.tbt + "ms").join(", ");
    warnings.push(key + ": TBT isolado acima do teto (" + outliers + "); mediana " + tbtMedian + "ms");
  }
}

if (warnings.length) {
  console.warn("Amostras isoladas acima dos budgets (registradas, sem mascarar a mediana):\n" +
    warnings.map((warning) => "  ⚠ " + warning).join("\n"));
}

if (failures.length) {
  console.error("Performance budget falhou:\n" + failures.map((failure) => "  ✗ " + failure).join("\n"));
  process.exit(1);
}

console.log(
  "Performance budgets OK (" + checked + " relatórios únicos; " + groups.size +
  " combinações rota/perfil x " + EXPECTED_RUNS +
  " execuções): FCP ≤ " + maxFcp + "ms, mediana LCP ≤ " + maxLcp +
  "ms, CLS ≤ " + maxCls + ", TTFB ≤ " + maxTtfb + "ms, mediana TBT ≤ " +
  maxTbt + "ms, INP ≤ " + maxInp + "ms, A11y ≥ " + minA11y + ".",
);
