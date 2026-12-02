import { it } from "vitest";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createServer } from "node:http";
import { promisify } from "node:util";
import { mkdtempSync, mkdirSync, copyFileSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CURATED_PATHS } from "../lib/curated-urls.mjs";
import { readRedirectMatrix } from "../lib/route-manifest.mjs";

const run = promisify(execFile);
const script = fileURLToPath(new URL("../check-soft-404.mjs", import.meta.url));
const root = fileURLToPath(new URL("../../", import.meta.url));
const aliases = await readRedirectMatrix(root);
const redirects = new Map(aliases.map(({ from, to }) => [from, to]));
const valid = new Set([
  ...CURATED_PATHS,
  ...aliases.map(({ to }) => to),
  "/robots.txt", "/sitemap-index.xml", "/logo.webp", "/manifest.json",
]);

async function exercise({ soft404 = false, badRedirect = false, emptyMatrix = false, fromEnv = false } = {}) {
  // Fresh working directory, deliberately without dist or route-manifest.json.
  const cwd = mkdtempSync(join(tmpdir(), "oti-soft404-"));
  const env = { ...process.env };
  delete env.CHECK_BASE_URL;
  delete env.SITE_BASE_URL;
  const requests = [];
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://fixture");
    requests.push(url.pathname);
    if (redirects.has(url.pathname)) {
      res.writeHead(301, { Location: (badRedirect ? "/" : redirects.get(url.pathname)) + url.search });
      return res.end();
    }
    if (valid.has(url.pathname) || soft404 && url.pathname === "/rota-inexistente-001") {
      res.writeHead(200, { "content-type": "text/html" });
      return res.end("<html><h1>Home</h1></html>");
    }
    res.writeHead(404, { "content-type": "text/html" });
    res.end('<html><meta name="robots" content="noindex, nofollow"><h1>Página não encontrada</h1></html>');
  });
  try {
    mkdirSync(join(cwd, "src/lib"), { recursive: true });
    for (const file of ["servicoBairroBlocos4s.json", "localIndexPolicy.json"]) {
      copyFileSync(join(root, "src/lib", file), join(cwd, "src/lib", file));
    }
    if (!emptyMatrix) copyFileSync(join(root, "src/lib/redirectMatrix.ts"), join(cwd, "src/lib/redirectMatrix.ts"));
    else writeFileSync(join(cwd, "src/lib/redirectMatrix.ts"), "export const redirects = [];");
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const base = `http://127.0.0.1:${server.address().port}`;
    if (fromEnv) env.CHECK_BASE_URL = base;
    const params = fromEnv ? [script] : [script, `--base=${base}/`];
    try {
      const { stdout } = await run(process.execPath, params, { cwd, env });
      return { code: 0, output: stdout, requests, report: JSON.parse(readFileSync(join(cwd, "reports/soft-404.json"), "utf8")) };
    } catch (error) {
      return { code: error.code, output: error.stdout + error.stderr, requests, report: JSON.parse(readFileSync(join(cwd, "reports/soft-404.json"), "utf8")) };
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
    rmSync(cwd, { recursive: true, force: true });
  }
}

it("verifica inventário e aliases por HTTP sem artefato legado", async () => {
  const result = await exercise();
  assert.equal(result.code, 0, result.output);
  assert.equal(result.report.status, "passed");
  assert.ok(result.report.checks > CURATED_PATHS.length);
  assert.match(result.output, new RegExp(`${CURATED_PATHS.length} rotas curadas, ${aliases.length} aliases`));
  for (const route of CURATED_PATHS) assert.ok(result.requests.includes(route), route);
  for (const { from } of aliases) assert.ok(result.requests.includes(from), from);
}, 30000);

it("usa CHECK_BASE_URL e detecta soft-404 real", async () => {
  const result = await exercise({ soft404: true, fromEnv: true });
  assert.equal(result.code, 1);
  assert.match(result.output, /rota-inexistente-001 → 200/);
  assert.equal(result.report.status, "failed");
  assert.ok(result.report.failures.length > 0);
}, 30000);

it("não aceita alias com destino errado", async () => {
  const result = await exercise({ badRedirect: true });
  assert.equal(result.code, 1);
  assert.match(result.output, /\[alias\].*Location \/ \(esperado/);
}, 30000);

it("falha se a matriz de aliases for vazia, sem requisições", async () => {
  const result = await exercise({ emptyMatrix: true });
  assert.equal(result.code, 1);
  assert.match(result.output, /matriz de aliases vazia/);
  assert.equal(result.requests.length, 0);
  assert.equal(result.report.status, "failed");
  assert.equal(result.report.checks, 0);
}, 30000);
