const round = (value) => Math.round(value);

function auditValue(report, id, fallback = null) {
  const value = report?.audits?.[id]?.numericValue;
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function metricValues(reports) {
  return {
    fcp: reports.map((r) => auditValue(r, "first-contentful-paint")).filter(Number.isFinite),
    lcp: reports.map((r) => auditValue(r, "largest-contentful-paint")).filter(Number.isFinite),
    cls: reports.map((r) => auditValue(r, "cumulative-layout-shift")).filter(Number.isFinite),
    ttfb: reports.map((r) => auditValue(r, "server-response-time")).filter(Number.isFinite),
    tbt: reports.map((r) => auditValue(r, "total-blocking-time")).filter(Number.isFinite),
    inp: reports.map((r) => auditValue(r, "interaction-to-next-paint")).filter(Number.isFinite),
    a11y: reports
      .map((r) => r?.categories?.accessibility?.score)
      .filter((value) => typeof value === "number" && Number.isFinite(value)),
  };
}

export function median(values) {
  const sorted = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
}

export function summarizePerformanceGroup(reports) {
  const values = metricValues(reports);
  const summary = { runs: reports.length, median: {}, min: {}, max: {}, values };
  for (const [key, samples] of Object.entries(values)) {
    summary.median[key] = median(samples);
    summary.min[key] = samples.length ? Math.min(...samples) : null;
    summary.max[key] = samples.length ? Math.max(...samples) : null;
  }
  return summary;
}

function display(metric, value) {
  if (value === null || value === undefined) return "n/a";
  if (metric === "a11y") return (value * 100).toFixed(1) + "%";
  if (metric === "cls") return value.toFixed(3);
  return round(value) + "ms";
}

export function evaluatePerformanceBudgets(groups, limits) {
  const failures = [];
  const warnings = [];
  let checkedReports = 0;

  const maximums = [
    ["fcp", "FCP", limits.maxFcp],
    ["lcp", "LCP", limits.maxLcp],
    ["cls", "CLS", limits.maxCls],
    ["ttfb", "TTFB", limits.maxTtfb],
    ["tbt", "TBT", limits.maxTbt],
    ["inp", "INP", limits.maxInp],
  ];

  for (const group of groups) {
    const stats = summarizePerformanceGroup(group.reports);
    checkedReports += stats.runs;

    for (const [key, label, limit] of maximums) {
      const value = stats.median[key];
      if (value === null || typeof limit !== "number") continue;
      if (value > limit) {
        failures.push(group.key + ": " + label + " mediana " + display(key, value) + " > " + display(key, limit));
      } else if (stats.max[key] > limit) {
        warnings.push(
          group.key + ": " + label + " outlier " + display(key, stats.max[key]) +
          " > " + display(key, limit) + "; mediana " + display(key, value) +
          " em " + stats.runs + " execução(ões)",
        );
      }
    }

    const a11y = stats.median.a11y;
    if (a11y !== null && typeof limits.minA11y === "number") {
      if (a11y < limits.minA11y) {
        failures.push(group.key + ": A11y mediana " + display("a11y", a11y) + " < " + display("a11y", limits.minA11y));
      } else if (stats.min.a11y < limits.minA11y) {
        warnings.push(
          group.key + ": A11y outlier " + display("a11y", stats.min.a11y) +
          " < " + display("a11y", limits.minA11y) + "; mediana " + display("a11y", a11y) +
          " em " + stats.runs + " execução(ões)",
        );
      }
    }
  }

  return { failures, warnings, checkedReports, checkedGroups: groups.length };
}
