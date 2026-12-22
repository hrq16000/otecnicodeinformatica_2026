import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { test } from "vitest";

const run = promisify(execFile);
const root = fileURLToPath(new URL("../../", import.meta.url));

test("gera fingerprint estável quando o builder não fornece Git", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "oti-build-version-"));
  try {
    await mkdir(join(cwd, "scripts"), { recursive: true });
    await mkdir(join(cwd, "src"), { recursive: true });
    await mkdir(join(cwd, "config"), { recursive: true });
    await cp(
      join(root, "scripts/generate-build-version.mjs"),
      join(cwd, "scripts/generate-build-version.mjs"),
    );
    await writeFile(join(cwd, "src/index.ts"), "export const value = 1;\n");
    await writeFile(join(cwd, "config/example.json"), "{}\n");
    await writeFile(join(cwd, "package.json"), "{}\n");
    await writeFile(join(cwd, "package-lock.json"), "{}\n");
    await writeFile(join(cwd, "vite.config.ts"), "export default {};\n");
    const env = { ...process.env, PATH: "" };
    for (const key of [
      "VITE_APP_VERSION",
      "CF_PAGES_COMMIT_SHA",
      "GITHUB_SHA",
      "LOVABLE_GIT_COMMIT_SHA",
      "VERCEL_GIT_COMMIT_SHA",
      "RENDER_GIT_COMMIT",
      "SOURCE_VERSION",
    ])
      delete env[key];

    await run(process.execPath, ["scripts/generate-build-version.mjs"], {
      cwd,
      env,
    });
    const first = JSON.parse(
      await readFile(join(cwd, "public/build-version.json"), "utf8"),
    ).version;
    await run(process.execPath, ["scripts/generate-build-version.mjs"], {
      cwd,
      env,
    });
    const second = JSON.parse(
      await readFile(join(cwd, "public/build-version.json"), "utf8"),
    ).version;

    assert.match(first, /^[0-9a-f]{7}$/);
    assert.notEqual(first, "dev");
    assert.equal(second, first);
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
