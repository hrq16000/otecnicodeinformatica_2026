import { describe, expect, it } from "vitest";
import { matchesCatalogServiceSearch } from "./service-search";

describe("busca local do catálogo", () => {
  const fields = ["Manutenção de notebook", "Limpeza preventiva", "SSD", "upgrade-ssd-ram"];
  it("combina palavras em campos diferentes, sem exigir acentos ou maiúsculas", () => {
    expect(matchesCatalogServiceSearch("MANUTENCAO ssd", fields)).toBe(true);
    expect(matchesCatalogServiceSearch("notebook upgrade", fields)).toBe(true);
  });
  it("não retorna resultados quando uma palavra não corresponde", () => {
    expect(matchesCatalogServiceSearch("notebook roteador", fields)).toBe(false);
  });
  it("lista todos com consulta vazia ou separadores", () => {
    expect(matchesCatalogServiceSearch("", fields)).toBe(true);
    expect(matchesCatalogServiceSearch("  - ", fields)).toBe(true);
  });
});
