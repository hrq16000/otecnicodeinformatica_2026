import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";

// This is an HTTP integration proof through disposable PostgREST and real
// PostgreSQL roles. It does not contact the portal or managed authentication.
test("Segurança — REST local: anon, autenticado, dados privados e RPC", () => {
  test.setTimeout(300_000);
  const output = execFileSync("node", ["tests/security/run-isolated.mjs", "http"], {
    encoding: "utf8",
    timeout: 280_000,
    stdio: ["ignore", "pipe", "inherit"],
  });
  console.log(output);
  expect(output).toContain("PASS: isolated REST + signed synthetic JWT");
});
