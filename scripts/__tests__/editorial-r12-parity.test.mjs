import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CURATED_ROUTES } from "../curated-routes-meta.mjs";
import { EDITORIAL_WAVE } from "../lib/editorial-wave.mjs";

const read = (path) =>
  readFileSync(new URL("../../" + path, import.meta.url), "utf8");

describe("R12: paridade e intenção editorial focal", () => {
  it("espelha o mesmo título e description que PageSEO emite na campanha", () => {
    const source = read("src/pages/OfertaSuporteCuritiba.tsx");
    const route = CURATED_ROUTES.find(
      (entry) => entry.path === "/oferta-suporte-curitiba",
    );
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
    expect(approved.has("como-criar-prompts-eficazes-chatgpt")).toBe(true);
    expect(approved.has("como-usar-ia-no-dia-a-dia-dicas-praticas")).toBe(false);
    const contents = read("src/data/blogPostsContent.tsx");
    const owner = contents.split('"como-criar-prompts-eficazes-chatgpt": {')[1];
    const ownerBody = owner.split('\n  "')[0];
    expect(ownerBody).toContain("soma 10 e contagem 2");
    const candidate = contents.split(
      '"como-usar-ia-no-dia-a-dia-dicas-praticas": {',
    )[1];
    const candidateBody = candidate.split('\n  "')[0];
    expect(candidateBody).toContain(
      'to="/blog/como-criar-prompts-eficazes-chatgpt"',
    );
    expect(candidateBody).not.toContain("soma 10 e contagem 2");
  });
});
