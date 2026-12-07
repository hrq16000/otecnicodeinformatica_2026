import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("política preventiva de arquivos dotenv", () => {
  it("ignora novos dotenv locais e preserva os exemplos", () => {
    const dir = mkdtempSync(join(tmpdir(), "oti-dotenv-ignore-"));
    try {
      execFileSync("git", ["-C", dir, "init", "-q"]);
      writeFileSync(
        join(dir, ".gitignore"),
        readFileSync(new URL("../../.gitignore", import.meta.url), "utf8"),
      );
      const paths = [
        ".env",
        ".env.production",
        ".env.staging",
        ".env.local",
        ".env.example",
        ".env.local.example",
      ];
      const ignored = execFileSync(
        "git",
        ["-C", dir, "check-ignore", "--stdin"],
        { input: paths.join("\n") + "\n", encoding: "utf8" },
      )
        .trim()
        .split("\n");
      expect(ignored).toEqual(paths.slice(0, 4));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
