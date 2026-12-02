import { describe, expect, it } from "vitest";
import { evaluatePerformanceBudgets, median } from "../lib/performance-budgets.mjs";

const LIMITS = {
  maxFcp: 2200,
  maxLcp: 3500,
  maxCls: 0.1,
  maxTtfb: 800,
  minA11y: 0.9,
  maxTbt: 350,
  maxInp: 200,
};

function report({ fcp = 1000, lcp = 2000, cls = 0.01, ttfb = 100, tbt = 20, inp = 80, a11y = 0.96 } = {}) {
  return {
    audits: {
      "first-contentful-paint": { numericValue: fcp },
      "largest-contentful-paint": { numericValue: lcp },
      "cumulative-layout-shift": { numericValue: cls },
      "server-response-time": { numericValue: ttfb },
      "total-blocking-time": { numericValue: tbt },
      "interaction-to-next-paint": { numericValue: inp },
    },
    categories: { accessibility: { score: a11y } },
  };
}

describe("performance budgets aggregate by route/device median", () => {
  it("calculates median for odd and even samples", () => {
    expect(median([3297, 3358, 4586])).toBe(3358);
    expect(median([1000, 2000, 3000, 4000])).toBe(2500);
    expect(median([])).toBeNull();
  });

  it("warns about one LCP outlier while preserving the 3500ms median budget", () => {
    const result = evaluatePerformanceBudgets(
      [{ key: "mobile /oferta-suporte-curitiba", reports: [
        report({ lcp: 3297 }),
        report({ lcp: 3358 }),
        report({ lcp: 4586 }),
      ] }],
      LIMITS,
    );

    expect(result.failures).toEqual([]);
    expect(result.checkedReports).toBe(3);
    expect(result.checkedGroups).toBe(1);
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]).toContain("LCP outlier 4586ms");
    expect(result.warnings[0]).toContain("mediana 3358ms");
  });

  it("fails when the median exceeds the unchanged absolute threshold", () => {
    const result = evaluatePerformanceBudgets(
      [{ key: "mobile /rota", reports: [
        report({ lcp: 3600 }),
        report({ lcp: 3700 }),
        report({ lcp: 3800 }),
      ] }],
      LIMITS,
    );

    expect(result.failures).toHaveLength(1);
    expect(result.failures[0]).toContain("LCP mediana 3700ms > 3500ms");
  });

  it("keeps routes and devices isolated instead of averaging unlike pages", () => {
    const result = evaluatePerformanceBudgets(
      [
        { key: "desktop /home", reports: [report({ lcp: 1800 }), report({ lcp: 1900 }), report({ lcp: 2000 })] },
        { key: "mobile /oferta", reports: [report({ lcp: 3600 }), report({ lcp: 3700 }), report({ lcp: 3800 })] },
      ],
      LIMITS,
    );

    expect(result.failures).toHaveLength(1);
    expect(result.failures[0]).toContain("mobile /oferta");
  });
});
