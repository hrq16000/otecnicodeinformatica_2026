import { afterEach, describe, expect, it } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const gate = fileURLToPath(
  new URL("../check-missing-exports.mjs", import.meta.url),
);
const tempDirs = [];

function runGate(files) {
  const cwd = mkdtempSync(join(tmpdir(), "oti-missing-exports-"));
  tempDirs.push(cwd);
  mkdirSync(join(cwd, "src"), { recursive: true });
  for (const [name, code] of Object.entries(files)) {
    writeFileSync(join(cwd, "src", name), code);
  }
  return spawnSync(process.execPath, [gate], { cwd, encoding: "utf8" });
}

afterEach(() => {
  while (tempDirs.length) {
    rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe("check-missing-exports — chamadas de roteador", () => {
  it("aceita métodos qualificados, espaços e optional chaining", () => {
    const result = runGate({
      "route.tsx": [
        'import { createFileRoute } from "@tanstack/react-router";',
        'export const Route = createFileRoute("/bairro")({});',
        "const a = Route.useParams();",
        "const b = Route . useParams();",
        "const c = Route?.useParams();",
      ].join("\n"),
    });
    expect(result.status, result.stderr).toBe(0);
  });

  it("bloqueia chamada livre sem import junto a método legítimo", () => {
    const result = runGate({
      "route.tsx": [
        'import { createFileRoute } from "@tanstack/react-router";',
        'export const Route = createFileRoute("/bairro")({});',
        "const a = Route.useParams();",
        "function Broken() { return useParams(); }",
      ].join("\n"),
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('usa "useParams" sem importar');
  });

  it.each(["", " "])("bloqueia chamada livre após spread (%j)", (space) => {
    const result = runGate({
      "route.tsx": `export const getParams = () => ({ ...${space}useParams() });`,
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('usa "useParams" sem importar');
  });

  it("continua bloqueando componente JSX sem import", () => {
    const result = runGate({
      "broken.tsx": 'export const App = () => <Navigate to="/" />;',
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('usa "Navigate" sem importar');
  });

  it("continua bloqueando export nomeado local ausente", () => {
    const result = runGate({
      "module.ts": "export const available = 1;",
      "consumer.ts": [
        'import { missing } from "./module";',
        "export const value = missing;",
      ].join("\n"),
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("não exporta esse nome");
  });

  it("aceita chamada livre com import explícito", () => {
    const result = runGate({
      "route.tsx": [
        'import { useParams } from "@tanstack/react-router";',
        "export const getParams = () => useParams();",
      ].join("\n"),
    });
    expect(result.status, result.stderr).toBe(0);
  });
});
