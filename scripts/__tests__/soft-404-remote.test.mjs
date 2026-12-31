import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { test } from "vitest";
import { readEdgeMonitorInventory } from "../lib/edge-monitor-inventory.mjs";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../../", import.meta.url));
const script = fileURLToPath(new URL("../check-soft-404.mjs", import.meta.url));
const inputs = [
  "localIndexPolicy.json",
  "servicoBairroBlocos4s.json",
  "redirectMatrix.ts",
];
const notFound =
  '<meta name="robots" content="noindex, nofollow">' +
  "<h1>Página não encontrada</h1>";

/** Run the actual daily gate against a loopback fixture, never production. */
async function exercise(broken) {
  const { validExact, redirects } = await readEdgeMonitorInventory({
    remote: true,
  });
  assert.ok(redirects.length >= 5);
  const aliases = new Map();
  redirects.forEach((rule, i) => aliases.set(rule.from, { ...rule, i }));
  const valid = new Set([
    ...validExact,
    ...redirects.map((rule) => rule.to),
    "/robots.txt",
    "/sitemap-index.xml",
    "/logo.webp",
    "/manifest.json",
  ]);
  const chain = redirects.find(
    (rule, i) => i >= 4 && !aliases.has(rule.to) && rule.to !== "/servicos",
  );
  assert.ok(chain);
  const temp = await mkdtemp(join(tmpdir(), "oti-soft404-"));
  let base;
  const server = createServer((req, res) => {
    const url = new URL(req.url, base);
    const rule = aliases.get(url.pathname);
    const send = (status, body = "", headers = {}) => {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.writeHead(status, headers);
      res.end(body);
    };
    if (rule) {
      if (broken && rule.i === 1)
        return send(301, "", { Location: `https://other.invalid${rule.to}` });
      if (broken && rule.i === 2)
        return send(301, "", { Location: "/destino-errado" });
      if (broken && rule.i === 3) return send(302, "", { Location: rule.to });
      const location = `${rule.i % 2 === 0 ? base : ""}${rule.to}${url.search}`;
      return send(rule.i % 2 === 0 ? 308 : 301, "", { Location: location });
    }
    if (broken && url.pathname === chain.to)
      return send(301, "", { Location: "/servicos" });
    if (broken && url.pathname === "/rota-inexistente-001")
      return send(200, "<h1>Home</h1>");
    if (
      broken &&
      ["/wp-admin", "/wp-login.php", "/.env", "/teste.php"].includes(
        url.pathname,
      )
    )
      return send(403);
    if (valid.has(url.pathname)) return send(200, "<h1>Rota válida</h1>");
    return send(404, notFound);
  });
  try {
    await mkdir(join(temp, "src/lib"), { recursive: true });
    await Promise.all(
      inputs.map((file) =>
        copyFile(join(root, "src/lib", file), join(temp, "src/lib", file)),
      ),
    );
    await new Promise((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    base = `http://127.0.0.1:${server.address().port}`;
    let code = 0;
    try {
      await run(process.execPath, [script, `--base=${base}`], {
        cwd: temp,
        env: { PATH: process.env.PATH || "" },
        timeout: 20_000,
      });
    } catch (error) {
      assert.equal(error.killed, false, "o monitor não deve expirar");
      code = error.code;
    }
    const report = JSON.parse(
      await readFile(join(temp, "reports/soft-404.json"), "utf8"),
    );
    return { code, report, redirects, chain };
  } finally {
    server.closeAllConnections();
    if (server.listening) await new Promise((resolve) => server.close(resolve));
    await rm(temp, { recursive: true, force: true });
  }
}

test("gate aceita 301/308 próprios e salto único", async () => {
  const { code, report } = await exercise(false);
  assert.equal(code, 0);
  assert.equal(report.mode, "remote");
  assert.equal(report.status, "passed");
  assert.deepEqual(report.failures, []);
  assert.ok(report.checks > 0);
});

test("gate rejeita redirects inválidos e soft-404, mas aceita bloqueio 403 de sondagem", async () => {
  const { code, report, redirects, chain } = await exercise(true);
  assert.equal(code, 1);
  assert.equal(report.status, "failed");
  const expected = [
    `[alias] ${redirects[1].from} → Location https://other.invalid`,
    `[alias] ${redirects[2].from} → Location /destino-errado`,
    `[alias] ${redirects[3].from} → 302`,
    `[alias] destino ${chain.to} → 301`,
    "[404] /rota-inexistente-001 → 200",
    "[404] /teste.php → 403",
  ];
  for (const finding of expected) {
    assert.ok(
      report.failures.some((line) => line.includes(finding)),
      finding,
    );
  }
  for (const probe of ["/wp-admin", "/wp-login.php", "/.env"]) {
    assert.ok(
      !report.failures.some((line) => line.includes(`[404] ${probe} → 403`)),
      `403 do WAF para ${probe} deve ser aceito como bloqueio seguro`,
    );
  }
});
