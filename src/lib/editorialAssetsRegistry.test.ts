import { describe, expect, it } from "vitest";
import { EDITORIAL_ASSETS } from "./editorialAssetsRegistry";

describe("editorial attribution compatibility", () => {
  it.each([
    "como-montar-pc-do-zero-guia-completo",
    "como-montar-pc-gamer-2026",
    "manutencao-preventiva-computador-guia",
  ])("recognizes existing CC BY-SA 2.5 provenance for %s", (slug) => {
    expect(EDITORIAL_ASSETS.find((asset) => asset.slug === slug)).toMatchObject({
      license: "CC BY-SA 2.5",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.5/",
      attributionRequired: true,
      author: "Darkone",
      sourceType: "WIKIMEDIA",
    });
  });
  it.each([
    ["boot-uefi-ou-legacy-como-identificar", "Paowee"],
    ["windows-reparo-automatico-em-loop", "Armchair"],
  ])("recognizes a declared screenshot credit for %s", (slug, author) => {
    expect(EDITORIAL_ASSETS.find((asset) => asset.slug === slug)).toMatchObject({
      author,
      attributionRequired: true,
      license: "CC BY-SA 4.0",
      sourceType: "WIKIMEDIA",
    });
  });
  it("requires credit for the already registered Free Art License 1.3 asset", () => {
    expect(EDITORIAL_ASSETS.find((asset) => asset.slug === "pendrive-somente-leitura-protegido-contra-gravacao")).toMatchObject({
      license: "Free Art License 1.3",
      licenseUrl: "https://artlibre.org/licence/lal/en/",
      attributionRequired: true,
      author: "smial",
    });
  });
});
