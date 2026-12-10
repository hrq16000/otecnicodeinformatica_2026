import { describe, expect, it } from "vitest";
import { ferramentaPorSlug } from "../ferramentasTecnicas";

describe("R15 F4 — decisão e conclusão técnica", () => {
  it("distingue cópia, restauração e recuperação sem forçar disco instável", () => {
    const tool = ferramentaPorSlug("verificador-de-backup")!;
    expect(tool.passos).toHaveLength(6);
    expect(tool.quandoParar.join(" ")).toContain("não force cópias");
    expect(tool.avisoSeguranca).toContain("pasta separada");
    expect(tool.conclusao).toContain("recuperação de dados");
    expect(tool.passos.find((p) => p.id === "teste-restauracao")?.descricao).toContain(
      "Um arquivo íntegro não comprova",
    );
    expect(tool.fontes.some((f) => f.url.includes("seagate.com"))).toBe(true);
  });

  it("delimita alcance coletivo, autorização e estabilidade Wi-Fi", () => {
    const tool = ferramentaPorSlug("roteiro-wifi-instavel")!;
    expect(tool.passos).toHaveLength(6);
    expect(tool.avisoSeguranca).toContain("sem autorização");
    expect(tool.conclusao).toContain("estações e o serviço compartilhado");
    expect(tool.conclusao).toContain("período observado");
    expect(tool.fontes.some((f) => f.url.includes("support.microsoft.com"))).toBe(true);
  });

  it("não conclui upgrade por percentual e testa a finalidade original", () => {
    const tool = ferramentaPorSlug("checklist-computador-lento")!;
    expect(tool.passos).toHaveLength(7);
    expect(tool.passos.find((p) => p.id === "memoria")?.descricao).toContain(
      "não comprova paginação",
    );
    expect(tool.conclusao).toContain("mesma tarefa em condições comparáveis");
  });
});
