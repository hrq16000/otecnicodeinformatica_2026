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
  it("keeps dedicated inventory metadata synchronized with the existing page sources", () => {
    expect(DEDICATED_PROBLEM_OWNERS).toHaveLength(2);
    for (const owner of DEDICATED_PROBLEM_OWNERS) {
      const source = readFileSync(owner.source, "utf8");
      expect(source).toContain(`const PATH = "/problemas/${owner.slug}"`);
      expect(source).toContain(`const TITLE = "${owner.title}"`);
      expect(source).toContain(JSON.stringify(owner.description));
      expect(source.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1].trim()).toBe(owner.h1);
    }
  });
});
