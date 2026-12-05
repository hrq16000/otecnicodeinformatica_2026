import { describe, expect, it } from "vitest";
import { readEditorialRegistrySource } from "../lib/editorial-registry-source.mjs";

const fixture = `const FIRST_WAVE_SLUGS = ["legacy"];
const WAVE_F4_R6: EditorialApproval[] = [
  { slug: "linux-bash" },
];
export const APPROVED_EDITORIAL_CONTENT = new Map<string, EditorialApproval>([
  ...FIRST_WAVE_SLUGS.map((slug) => [slug, slug]),
  ...WAVE_F4_R6.map((a) => [a.slug, a]),
]);`;

describe("paridade da origem do registro editorial", () => {
  it("reconhece identificadores compostos de onda e slugs únicos", () => {
    expect(readEditorialRegistrySource(fixture)).toEqual({
      registered: ["legacy", "linux-bash"],
      unused: [],
      undeclared: [],
      duplicateWaves: [],
      mapFound: true,
    });
  });
  it("não aceita onda declarada sem participação no mapa de aprovação", () => {
    const source = fixture.replace(
      "...WAVE_F4_R6.map((a) => [a.slug, a]),",
      "",
    );
    expect(readEditorialRegistrySource(source).unused).toEqual(["WAVE_F4_R6"]);
  });
  it("detecta referências sem declaração e ausência de mapa", () => {
    expect(
      readEditorialRegistrySource(
        fixture.replace("...WAVE_F4_R6.map", "...WAVE_NOVA.map"),
      ).undeclared,
    ).toEqual(["WAVE_NOVA"]);
    expect(
      readEditorialRegistrySource(fixture.split("export const")[0]).mapFound,
    ).toBe(false);
  });
});
