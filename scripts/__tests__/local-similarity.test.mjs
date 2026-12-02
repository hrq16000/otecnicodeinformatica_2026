import { test } from "vitest";
import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { CURATED_PATHS } from "../lib/curated-urls.mjs";
import { LOCAIS_INDEXAVEIS } from "../lib/local-inventory.mjs";

const REPO = process.cwd();
const CROSS = [...new Set(CURATED_PATHS.filter((p) => /^\/(servicos|problemas|bairros)\//.test(p)))];
const ALL = [...new Set([...LOCAIS_INDEXAVEIS, ...CROSS])];
const PROGRAMMATIC = "check-programmatic-similarity.mjs";
const CLUSTER = "check-cross-cluster-similarity.mjs";
const gate = (name) => join(REPO, "scripts", name);
const html = (path) =>
  '<html><head><meta name="robots" content="index,follow"></head><body><main>' +
  Array.from({ length: 90 }, (_, n) => `${path}-palavra-${n}`).join(" ") +
  "</main></body></html>";

function fixture(fn) {
  const root = mkdtempSync(join(tmpdir(), "oti-similaridade-"));
  const dist = join(root, "dist");
  mkdirSync(dist);
  for (const source of ["src/lib/localIndexPolicy.json", "src/lib/servicoBairroBlocos4s.json"]) {
    const target = join(root, source);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(REPO, source), target);
  }
  const put = (path, content = html(path)) => {
    const file = join(dist, path.slice(1), "index.html");
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  };
  const env = { ...process.env, SSR_BASE_URL: "", SSR_FORCE_REFRESH: "" };
  const run = (script) => {
    const r = spawnSync(process.execPath, [gate(script), dist], { cwd: root, env, encoding: "utf8" });
    return { status: r.status, log: r.stdout + r.stderr };
  };
  return Promise.resolve().then(() => fn({ root, dist, put, run, env }))
    .finally(() => rmSync(root, { recursive: true, force: true }));
}

test("dist vazio nunca aprova similaridade local nem cruzada", () =>
  fixture(({ run }) => {
    for (const script of [PROGRAMMATIC, CLUSTER]) {
      const result = run(script);
      assert.equal(result.status, 1);
      assert.match(result.log, /cobertura incompleta/);
    }
  }));

test("cobertura completa e conteúdos distintos passam; ausência de uma rota bloqueia", () =>
  fixture(({ put, run, dist }) => {
    ALL.forEach((path) => put(path));
    assert.equal(run(PROGRAMMATIC).status, 0);
    assert.equal(run(CLUSTER).status, 0);
    const path = LOCAIS_INDEXAVEIS.find((p) => CROSS.includes(p));
    rmSync(join(dist, path.slice(1), "index.html"));
    assert.equal(run(PROGRAMMATIC).status, 1);
    assert.equal(run(CLUSTER).status, 1);
  }));

test("os limiares existentes continuam bloqueando duplicidade em ambos os gates", () =>
  fixture(({ put, run }) => {
    ALL.forEach((path) => put(path));
    put(LOCAIS_INDEXAVEIS[1], html(LOCAIS_INDEXAVEIS[0]));
    const local = run(PROGRAMMATIC);
    assert.equal(local.status, 1);
    assert.match(local.log, /quase idênticas/);
    const service = CROSS.find((p) => p.startsWith("/servicos/"));
    const problem = CROSS.find((p) => p.startsWith("/problemas/"));
    put(problem, html(service));
    const cross = run(CLUSTER);
    assert.equal(cross.status, 1);
    assert.match(cross.log, /quase idêntico entre clusters/);
  }));

test("noindex em página curada não pode reduzir a cobertura silenciosamente", () =>
  fixture(({ put, run }) => {
    ALL.forEach((path) => put(path));
    const path = LOCAIS_INDEXAVEIS.find((p) => CROSS.includes(p));
    put(path, html(path).replace('name="robots" content="index,follow"', 'content="noindex,follow" name="robots"'));
    assert.equal(run(PROGRAMMATIC).status, 1);
    assert.equal(run(CLUSTER).status, 1);
  }));

test("SSR real por HTTP prepara a cobertura sem exigir HTML estático", () =>
  fixture(async ({ root, dist, env }) => {
    const server = createServer((req, res) => {
      res.setHeader("Content-Type", "text/html");
      res.end(html(req.url));
    });
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const url = `http://127.0.0.1:${server.address().port}`;
      for (const script of [PROGRAMMATIC, CLUSTER]) {
        await promisify(execFile)(process.execPath, [gate(script), dist], {
          cwd: root, env: { ...env, SSR_BASE_URL: url },
        });
      }
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }));
