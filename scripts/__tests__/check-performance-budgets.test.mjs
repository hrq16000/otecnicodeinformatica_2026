import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const scriptPath = fileURLToPath(new URL("../check-performance-budgets.mjs", import.meta.url));
const tempDirs = [];

function makeReport(lcp) {
  return {
    requestedUrl: "http://127.0.0.1:4173/oferta-suporte-curitiba",
    configSettings: { formFactor: "mobile" },
    audits: {
      "first-contentful-paint": { numericValue: 1000 },
      "largest-contentful-paint": { numericValue: lcp },
      "cumulative-layout-shift": { numericValue: 0.01 },
      "server-response-time": { numericValue: 100 },
      "total-blocking-time": { numericValue: 20 },
      "interaction-to-next-paint": { numericValue: 80 },
    },
    categories: { accessibility: { score: 0.96 } },
  };
}

function runBudget(lcps) {
  const cwd = mkdtempSync(join(tmpdir(), "oti-lighthouse-budget-"));
  tempDirs.push(cwd);
  const dir = join(cwd, ".lighthouseci-mobile");
  mkdirSync(dir, { recursive: true });
  lcps.forEach((lcp, index) => {
    writeFileSync(join(dir, "run-" + (index + 1) + ".report.json"), JSON.stringify(makeReport(lcp)));
  });
  return spawnSync(process.execPath, [scriptPath], { cwd, encoding: "utf8" });
}

afterEach(() => {
  while (tempDirs.length) rmSync(tempDirs.pop(), { recursive: true, force: true });
});

describe("check-performance-budgets median aggregation", () => {
  it("warns for a single LCP outlier while median remains below 3500ms", () => {
    const result = runBudget([3297, 3358, 4586]);
    expect(result.status).toBe(0);
    expect(result.stderr).toContain("LCP isolado acima do teto");
    expect(result.stderr).toContain("mediana 3358ms");
  });

  it("fails when the median LCP exceeds the unchanged 3500ms threshold", () => {
    const result = runBudget([3600, 3700, 3800]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("mediana LCP 3700ms > 3500ms");
  });

  it("fails closed when stale reports create more than three runs for one route", () => {
    const result = runBudget([1800, 1900, 2000, 2100]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("4/3 execuções Lighthouse");
  });
});
