import { describe, expect, it } from "vitest";
import { enriquecimentoDe } from "../enriquecimentoConteudo";

const pilots = [
  ["/problemas/notebook-nao-liga", "limite-seguro-notebook-nao-liga"],
  ["/problemas/computador-lento", "medicao-lentidao-sem-formatar"],
  ["/problemas/wifi-instavel", "registro-minimo-wifi"],
  ["/problemas/impressora-nao-imprime", "fix-impressora-comunicacao"],
] as const;

describe("R17 F4 — conhecimento aplicado", () => {
  it.each(pilots)("mantém foto instrutiva licenciada em %s", (path, id) => {
    const block = enriquecimentoDe(path)?.blocos?.find((item) => item.id === id);
    expect(block?.itens.length).toBeGreaterThan(1);
    const photo = block?.fotoInstrutiva;
    expect(photo?.src).toMatch(/^\/blog\/.*\.webp$/);
    expect(photo?.srcSet).toContain("768w");
    expect(photo?.width).toBe(1200);
    expect(photo?.height).toBe(630);
    expect(photo?.origem).toContain("commons.wikimedia.org");
    expect(photo?.licencaUrl).toContain("creativecommons.org");
    expect(photo?.autor).toBeTruthy();
    expect(photo?.legenda).toBeTruthy();
    expect(photo?.alt).toBeTruthy();
  });
});
