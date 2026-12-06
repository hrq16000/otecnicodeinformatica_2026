import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync(new URL("../../src/pages/ConsertoImpressoraCuritiba.tsx", import.meta.url), "utf8");

describe("R14 — diagnóstico editorial de impressoras", () => {
  it("separa causas mecânicas e tecnologias antes de recomendar reparo", () => {
    expect(page).toContain('Verificação de tração, caminho do papel, sensores e obstruções antes de indicar peça.');
    expect(page).toContain('Separação entre suprimento, cabeça de impressão, alinhamento, fusor ou mecanismo conforme a tecnologia.');
    expect(page).toContain('Inspeção do caminho do papel, roletes, sensores e resíduos para localizar o ponto do atolamento.');
    expect(page).not.toContain('Troca do rolo de tração e limpeza do mecanismo.');
    expect(page).not.toContain('Limpeza profunda da cabeça de impressão ou troca quando necessário.');
    expect(page).not.toContain('Limpeza dos sensores e troca de roletes desgastados.');
  });

  it("preserva os caminhos do owner comercial, os guias diagnósticos e o valor canônico", () => {
    expect(page).toContain('const PATH = "/conserto-impressora-curitiba"');
    expect(page).toContain('href="/problemas/impressora-nao-imprime"');
    expect(page).toContain('href="/blog/impressora-offline-como-resolver"');
    expect(page).toContain('href="/blog/como-instalar-impressora-windows-passo-a-passo"');
    expect(page).toContain('VALOR_VISITA_LABEL');
  });
});
