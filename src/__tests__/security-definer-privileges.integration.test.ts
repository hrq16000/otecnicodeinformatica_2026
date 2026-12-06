import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("admin_link_os_lead — PostgreSQL descartável, papéis reais", () => {
  it("nega anon e autenticado, prova controles positivos e regressões", () => {
    const output = execFileSync("node", ["tests/security/run-isolated.mjs", "sql"], {
      encoding: "utf8",
      timeout: 240_000,
      stdio: ["ignore", "pipe", "inherit"],
    });
    console.log(output);
    expect(output).toContain("PASS: R11 isolated proof (sql)");
  }, 250_000);
});
