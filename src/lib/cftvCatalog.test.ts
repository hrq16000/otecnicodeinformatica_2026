import { describe, expect, it } from "vitest";
import { cftvCatalog, cftvMeta, cftvServiceSchema, kit4 } from "../../config/cftv-catalog.mjs";
import { commercialConfig } from "@/lib/config/commercial";
describe("F-S2 CFTV — referência comercial", () => {
  it("expõe exatamente os 13 itens aprovados, sem valores duplicados", () => {
    expect(cftvCatalog).toHaveLength(13);
    expect(new Set(cftvCatalog.map(item => item.id)).size).toBe(13);
    for (const rate of Object.values(commercialConfig.electronicSecurity)) {
      expect(cftvCatalog.find(item => item.id === rate.id)).toMatchObject(rate);
    }
    expect(cftvCatalog.filter(item => item.group === "equipamentos")).toHaveLength(6);
    expect(cftvCatalog.filter(item => item.group === "servicos")).toHaveLength(7);
  });
  it("mantém metadados e schema coerentes nas oito rotas sem Offer fechado", () => {
    for (const city of ["Curitiba e Região", "Curitiba", "São José dos Pinhais", "Litoral do Paraná", "Guaratuba", "Araucária", "Campo Largo", "Pinhais"]) {
      const meta = cftvMeta(city);
      const schema = cftvServiceSchema(city, city === "Curitiba e Região");
      expect(meta.description).toContain(kit4.priceLabel);
      expect(meta.description).toContain("sujeito a orçamento");
      expect(schema.description).toBe(meta.description);
      expect(schema).not.toHaveProperty("offers");
      expect(JSON.stringify(schema)).not.toContain("1.350");
    }
  });
});
