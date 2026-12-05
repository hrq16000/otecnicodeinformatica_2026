import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EDITORIAL_WAVE_SLUGS } from "../lib/editorial-wave.mjs";
import { validateEditorialWavePolicy } from "../lib/editorial-wave-policy.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const registry = read("../../src/lib/blogEditorialRegistry.ts");
const policy = JSON.parse(
  read("../../config/editorial-wave-authorizations.json"),
);
const check = (source = registry, build = EDITORIAL_WAVE_SLUGS, p = policy) =>
  validateEditorialWavePolicy(source, build, p);

describe("3O: autorização editorial por onda", () => {
  it("preserva 78 históricos e 170 URLs homologadas sem somar revisões", () => {
    expect(check()).toEqual({ errors: [], unique: 170, historical: 78 });
  });

  it("rejeita inclusão não autorizada mesmo com paridade", () => {
    const altered = registry.replace(
      "const WAVE_F4_R8: EditorialApproval[] = [",
      'const WAVE_F4_R8: EditorialApproval[] = [\n  { slug: "nao-autorizado" },',
    );
    const result = check(altered, [...EDITORIAL_WAVE_SLUGS, "nao-autorizado"]);
    expect(result.errors).toContain(
      "coorte WAVE_F4_R8: registro diverge da autorização individual",
    );
  });

  it("rejeita troca de slug que mantém o total", () => {
    const original = "como-economizar-bateria-celular";
    const replacement = "candidato-sem-autorizacao";
    expect(
      check(
        registry.replace(`slug: "${original}"`, `slug: "${replacement}"`),
        EDITORIAL_WAVE_SLUGS.map((s) => (s === original ? replacement : s)),
      ).errors,
    ).not.toHaveLength(0);
  });

  it("rejeita duplicação dentro de uma onda e duplicação no build", () => {
    const original = "como-economizar-bateria-celular";
    const altered = registry.replace(
      "const WAVE_F4_R8: EditorialApproval[] = [",
      `const WAVE_F4_R8: EditorialApproval[] = [\n  { slug: "${original}" },`,
    );
    expect(check(altered).errors).not.toHaveLength(0);
    const result = check(registry, [...EDITORIAL_WAVE_SLUGS, original]);
    expect(result.errors).toContain(
      "paridade quebrada entre autorização, registro e onda de build",
    );
  });

  it("rejeita coorte vinculada sem autorização do proprietário", () => {
    const altered = registry
      .replace(
        "export const APPROVED_EDITORIAL_CONTENT",
        'const WAVE_NOVA: EditorialApproval[] = [\n  { slug: "nova" },\n];\nexport const APPROVED_EDITORIAL_CONTENT',
      )
      .replace(
        "...WAVE_F4_R8.map(",
        "...WAVE_NOVA.map((a) => [a.slug, a]),\n  ...WAVE_F4_R8.map(",
      );
    const result = check(altered, [...EDITORIAL_WAVE_SLUGS, "nova"]);
    expect(result.errors).toContain("coorte sem autorização: WAVE_NOVA");
  });

  it("rejeita onda autorizada mas órfã, e espelho incompleto", () => {
    expect(
      check(
        registry.replace("...WAVE_F4_R8.map(", "...WAVE_INEXISTENTE.map("),
      ).errors,
    ).not.toHaveLength(0);
    const result = check(registry, EDITORIAL_WAVE_SLUGS.slice(1));
    expect(result.errors).not.toHaveLength(0);
  });

  it("não permite reescrever o teto ou o escopo histórico 3O", () => {
    const modified = structuredClone(policy);
    modified.historical.maxUnique = 170;
    expect(check(registry, EDITORIAL_WAVE_SLUGS, modified).errors).toContain(
      "histórico 3O/11G: escopo de dois artigos ou teto de 78 alterado",
    );
    modified.historical.maxUnique = 78;
    modified.historical.round3O.pop();
    const result = check(registry, EDITORIAL_WAVE_SLUGS, modified);
    expect(result.errors).not.toHaveLength(0);
  });

  it("aceita nova coorte somente com autorização explícita e paridade", () => {
    const altered = registry
      .replace(
        "export const APPROVED_EDITORIAL_CONTENT",
        'const WAVE_NOVA: EditorialApproval[] = [\n  { slug: "nova" },\n];\nexport const APPROVED_EDITORIAL_CONTENT',
      )
      .replace(
        "...WAVE_F4_R8.map(",
        "...WAVE_NOVA.map((a) => [a.slug, a]),\n  ...WAVE_F4_R8.map(",
      );
    const modified = structuredClone(policy);
    modified.cohorts.push({
      id: "WAVE_NOVA",
      evidence: "autorização de fixture; não é promoção real",
      slugs: ["nova"],
    });
    const result = check(altered, [...EDITORIAL_WAVE_SLUGS, "nova"], modified);
    expect(result).toEqual({
      errors: [],
      unique: 171,
      historical: 78,
    });
  });
});
