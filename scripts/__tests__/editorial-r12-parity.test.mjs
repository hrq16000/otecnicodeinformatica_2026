import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CURATED_ROUTES } from "../curated-routes-meta.mjs";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";

function read(path) {
  const url = new URL("../../" + path, import.meta.url);
  return readFileSync(url, "utf8");
}

function post(contents, slug) {
  const key = `"${slug}": {`;
  return contents.split(key)[1]?.split('\n  "')[0];
}

describe("R12: paridade e intenção editorial focal", () => {
  it("espelha título e description da campanha SSR", () => {
    const source = read("src/pages/OfertaSuporteCuritiba.tsx");
    const campaign = "/oferta-suporte-curitiba";
    const route = CURATED_ROUTES.find((entry) => entry.path === campaign);
    const title = source.match(/const TITLE = "([^"]+)";/)?.[1];
    const description = source.match(/const DESCRIPTION =\s*"([^"]+)";/)?.[1];
    expect(title).toBeTruthy();
    expect(description).toBeTruthy();
    expect(source).toContain("title={TITLE}");
    expect(source).toContain("description={DESCRIPTION}");
    expect(route?.title).toBe(title);
    expect(route?.description).toBe(description);
  });

  it("preserva o owner de prompts e a URL residual fora do índice", () => {
    const approved = new Set(EDITORIAL_WAVE.map((entry) => entry.slug));
    const owner = "como-criar-prompts-eficazes-chatgpt";
    const candidate = "como-usar-ia-no-dia-a-dia-dicas-praticas";
    expect(approved.has(owner)).toBe(true);
    expect(approved.has(candidate)).toBe(false);
    const contents = read("src/data/blogPostsContent.tsx");
    expect(post(contents, owner)).toContain("soma 10 e contagem 2");
    const ownerLink = `to="/blog/${owner}"`;
    expect(post(contents, candidate)).toContain(ownerLink);
    expect(post(contents, candidate)).not.toContain("soma 10 e contagem 2");
  });
});
