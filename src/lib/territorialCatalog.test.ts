import { describe, expect, it } from "vitest";
import { CURITIBA_OFFICIAL_NEIGHBORHOODS, CURITIBA_SEARCH_REFERENCES, RMC_MUNICIPALITIES, SJP_MAPPED_LOCALITIES, TERRITORIAL_CATALOG } from "./territorialCatalog";
import { LOCALIDADES_FUNCIONAIS, CIDADES_RMC_NOMES, CURITIBA_BAIRROS_NOMES } from "./bairrosSelect";
import { parseExplicitLocality, validateEntryLocality } from "./geoContext";

describe("territorial catalog independent of editorial and availability", () => {
  it("keeps 29 IBGE municipalities and 75 distinct official Curitiba neighborhoods", () => {
    expect(RMC_MUNICIPALITIES).toHaveLength(29);
    expect(new Set(RMC_MUNICIPALITIES.map(r => r.ibge)).size).toBe(29);
    expect(RMC_MUNICIPALITIES.every(r => /^41[0-9]{5}$/.test(r.ibge))).toBe(true);
    expect(CURITIBA_OFFICIAL_NEIGHBORHOODS).toHaveLength(75);
    expect(new Set(CURITIBA_OFFICIAL_NEIGHBORHOODS.map(r => r.id)).size).toBe(75);
    expect(CURITIBA_SEARCH_REFERENCES.map(r => r.kind)).toEqual(["alias", "alias"]);
    expect(CURITIBA_OFFICIAL_NEIGHBORHOODS.find(r => r.name === "Cidade Industrial")?.aliases).toContain("CIC");
    expect(SJP_MAPPED_LOCALITIES).toHaveLength(41);
    expect(SJP_MAPPED_LOCALITIES.every(r => !r.selectable && r.classification === "pendente")).toBe(true);
    expect(TERRITORIAL_CATALOG.every(r => r.coverage === "nao_confirmada" && r.modalities.length === 0 && r.editorialEligibility === "independente_da_dimensao")).toBe(true);
  });
  it("expands only functional options, preserving legacy lists used by Home and editorial", () => {
    expect(LOCALIDADES_FUNCIONAIS).toHaveLength(106);
    expect(new Set(LOCALIDADES_FUNCIONAIS).size).toBe(106);
    expect(CIDADES_RMC_NOMES).toHaveLength(11);
    expect(CURITIBA_BAIRROS_NOMES).toHaveLength(60);
    expect(LOCALIDADES_FUNCIONAIS).toContain("Tingui, Curitiba");
    expect(LOCALIDADES_FUNCIONAIS).toContain("Balsa Nova, PR");
  });
  it("resolves exact new municipality and neighborhood and rejects mismatched UF", () => {
    expect(parseExplicitLocality("Balsa Nova, PR").locality?.ibge).toBe("4102307");
    expect(parseExplicitLocality("Tingui, Curitiba, PR").locality?.neighborhood).toBe("Tingui");
    expect(parseExplicitLocality("Balsa Nova, SC").locality).toBeUndefined();
    expect(validateEntryLocality({ city: "Balsa Nova", uf: "PR", ibge: "4102307" })?.label).toBe("Balsa Nova, PR");
    expect(validateEntryLocality({ city: "Balsa Nova", uf: "PR", ibge: "4106902" })).toBeUndefined();
  });
  it("resolves the SJP alias only in explicit locality context", () => {
    for (const value of ["SJP", "SJP, PR", "São José dos Pinhais", "Sao Jose dos Pinhais", "moro em SJP"]) {
      expect(parseExplicitLocality(value).locality).toMatchObject({
        city: "São José dos Pinhais", uf: "PR", ibge: "4125506",
      });
    }
    expect(parseExplicitLocality("SJP, SC").locality).toBeUndefined();
    expect(parseExplicitLocality("Você atende SJP?").locality).toBeUndefined();
    expect(parseExplicitLocality("Meu computador veio da loja SJP").locality).toBeUndefined();
  });
  it("does not silently discard or misclassify mapped SJP names", () => {
    for (const value of ["Afonso Pena, SJP", "Afonso Pena, São José dos Pinhais", "Centro, São José dos Pinhais", "Quississana, SJP"]) {
      expect(parseExplicitLocality(value)).toEqual({ localityPending: true });
    }
    expect(parseExplicitLocality("Centro")).toEqual({ localityPending: true });
    expect(parseExplicitLocality("Centro, Curitiba").locality).toMatchObject({
      city: "Curitiba", neighborhood: "Centro", ibge: "4106902",
    });
  });
});
