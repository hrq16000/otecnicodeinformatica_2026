import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const runner = fileURLToPath(new URL("./with-ssr-server.mjs", import.meta.url));
const local = fileURLToPath(
  new URL("./run-postbuild-local-gates.sh", import.meta.url),
);

test("preview without compiled artifact fails instead of falling back to a different server", () => {
  const dir = mkdtempSync(join(tmpdir(), "ssr-no-build-"));
  try {
    const result = spawnSync(
      process.execPath,
      [runner, "--preview", "echo", "unexpected"],
      { cwd: dir, encoding: "utf8" },
    );
    assert.equal(result.status, 1);
    assert.match(result.stderr, /artefato SSR ausente/);
    assert.doesNotMatch(result.stdout, /unexpected/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("official deploy checks select the compiled SSR, not Vite dev", () => {
  const pkg = JSON.parse(
    readFileSync(new URL("../package.json", import.meta.url), "utf8"),
  );
  assert.match(
    pkg.scripts["deploy:check"],
    /with-ssr-server\.mjs --preview node scripts\/run-pipeline\.mjs deploy:check$/,
  );
  assert.match(
    pkg.scripts["deploy:check:strict"],
    /--preview.*--with-optional$/,
  );
  const workflow = readFileSync(
    new URL("../.github/workflows/ci.yml", import.meta.url),
    "utf8",
  );
  assert.match(
    workflow,
    /!cancelled\(\) && steps\.build_artifact\.outcome == 'success'/,
  );
  assert.match(
    workflow,
    /with-ssr-server\.mjs --preview bash scripts\/run-postbuild-local-gates\.sh/,
  );
});

test("both local gates run even when interlinking fails; each exit is blocking", () => {
  const root = mkdtempSync(join(tmpdir(), "ssr-local-gates-"));
  try {
    const bin = join(root, "bin");
    mkdirSync(bin);
    writeFileSync(
      join(bin, "npm"),
      '#!/bin/sh\ntest "$*" = "run check:local-interlinking" || exit 99\necho interlinking-ran\nexit "$INTERLINKING"\n',
      { mode: 0o755 },
    );
    writeFileSync(
      join(bin, "node"),
      '#!/bin/sh\ntest "$*" = "scripts/check-index-health.mjs --base=http://127.0.0.1:8080 --strict" || exit 99\necho index-ran\nexit "$INDEX_HEALTH"\n',
      { mode: 0o755 },
    );
    for (const [interlinking, index] of [
      [0, 0],
      [1, 0],
      [0, 1],
    ]) {
      const result = spawnSync("bash", [local], {
        cwd: root,
        encoding: "utf8",
        env: {
          ...process.env,
          PATH: bin + ":" + process.env.PATH,
          SSR_BASE_URL: "http://127.0.0.1:8080",
          INTERLINKING: String(interlinking),
          INDEX_HEALTH: String(index),
        },
      });
      assert.equal(result.status, interlinking || index);
      assert.match(result.stdout, /interlinking-ran/);
      assert.match(result.stdout, /index-ran/);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
