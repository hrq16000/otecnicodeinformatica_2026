import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CURATED_PATHS } from "../../../scripts/lib/curated-urls.mjs";
import { DEDICATED_PROBLEM_OWNERS, problemaPagesData, urlsDuplicadasEntreFontes } from "../problemIntentSources";
import { avaliarIntencao } from "../problemIntentPolicy";

describe("problem inventory reconciles dedicated owners without changing SEO policy", () => {
  it("covers every curated symptom path exactly once, excluding the hub", () => {
    const entries = problemaPagesData();
    const curated = (CURATED_PATHS as (string | { path: string })[])
      .map(p => typeof p === "string" ? p : p.path)
      .filter(p => p.startsWith("/problemas/"));
    expect(new Set(entries.map(p => p.url)).size).toBe(entries.length);
    expect(urlsDuplicadasEntreFontes()).toEqual([]);
    expect(entries.filter(p => p.indexavel).map(p => p.url).sort()).toEqual([...new Set(curated)].sort());
    expect(entries.some(p => p.url === "/problemas")).toBe(false);
    for (const entry of entries.filter(p => p.origem === "dedicatedOwner")) {
      expect(entry.indexavel).toBe(true);
      expect(avaliarIntencao(entry)).toEqual([]);
    }
  });
  it("uses the shared canonical metadata in React and the static runtime", () => {
    expect(DEDICATED_PROBLEM_OWNERS).toHaveLength(2);
    const staticSource = readFileSync("scripts/curated-routes-meta.mjs", "utf8");
    const names = ["NOTEBOOK_NAO_LIGA_META", "COMPUTADOR_LENTO_META"];
    for (const [i, owner] of DEDICATED_PROBLEM_OWNERS.entries()) {
      const source = readFileSync(owner.source, "utf8");
      const name = names[i];
      expect(source).toContain(`const PATH = "/problemas/${owner.slug}"`);
      expect(source).toContain(`const TITLE = ${name}.title`);
      expect(source).toContain(`const DESCRIPTION = ${name}.description`);
      expect(source).toContain(`{${name}.h1}`);
      expect(staticSource).toContain(`path: "/problemas/${owner.slug}",\n    title: ${name}.title,\n    description: ${name}.description,\n    h1: ${name}.h1,`);
      expect(problemaPagesData().find(p => p.url === "/problemas/" + owner.slug)).toMatchObject({
        titulo: owner.title, h1: owner.h1, metaDescription: owner.description, indexavel: true,
      });
    }
  });
});
