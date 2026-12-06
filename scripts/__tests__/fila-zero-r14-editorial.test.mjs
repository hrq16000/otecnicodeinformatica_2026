import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync(
  new URL("../../src/pages/ConsertoImpressoraCuritiba.tsx", import.meta.url),
  "utf8",
);

describe("R14 — diagnóstico editorial de impressoras", () => {
  it("separa causas e tecnologias antes de recomendar reparo", () => {
    const required = [
      "Verificação de tração, caminho do papel, sensores e obstruções antes de indicar peça.",
      "Separação entre suprimento, cabeça de impressão, alinhamento, fusor ou mecanismo conforme a tecnologia.",
      "Inspeção do caminho do papel, roletes, sensores e resíduos para localizar o ponto do atolamento.",
    ];
    const obsolete = [
      "Troca do rolo de tração e limpeza do mecanismo.",
      "Limpeza profunda da cabeça de impressão ou troca quando necessário.",
      "Limpeza dos sensores e troca de roletes desgastados.",
    ];
    for (const phrase of required) {
      expect(page).toContain(phrase);
    }
    for (const phrase of obsolete) {
      expect(page).not.toContain(phrase);
    }
  });

  it("preserva o owner comercial, os guias e o valor canônico", () => {
    expect(page).toContain('const PATH = "/conserto-impressora-curitiba"');
    const links = [
      "/problemas/impressora-nao-imprime",
      "/blog/impressora-offline-como-resolver",
      "/blog/como-instalar-impressora-windows-passo-a-passo",
    ];
    for (const link of links) {
      expect(page).toContain(`href="${link}"`);
    }
    expect(page).toContain("VALOR_VISITA_LABEL");
  });
});
