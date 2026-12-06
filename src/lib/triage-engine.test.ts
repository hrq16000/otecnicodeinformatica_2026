import { describe, expect, it } from "vitest";
import { triage } from "./triage-engine.js";

describe("motor local de triagem", () => {
  it.each([
    ["notebook esquentando e desligando", "manutencao_preventiva"],
    ["tela azul quando abro jogo", "sistema_formatacao"],
    ["não dá vídeo mas o cooler gira", "placa_mae_energia"],
    ["notebook liga mas tela preta", "placa_mae_energia"],
    ["quero trocar HD por SSD", "upgrade_desempenho"],
    ["computador lento há meses", "upgrade_desempenho"],
    ["notebook com linhas na tela", "tela_carcaca_dobradica"],
    ["DOBRADIÇA quebrou", "tela_carcaca_dobradica"],
    ["computador com vírus", "sistema_formatacao"],
  ])("classifica %s", (input, expected) => {
    const result = triage(input);
    expect(result.serviceId).toBe(expected);
    expect(result.confidence).toBeGreaterThan(0.5);
    expect(result.confidence).toBeLessThanOrEqual(0.95);
  });

  it.each([
    "",
    "problema",
    "preciso de ajuda",
    "não esquenta",
    "sem cheiro de queimado",
    "não trava",
    "curto jogar",
  ])("não inventa diagnóstico para %s", (input) => {
    expect(triage(input)).toMatchObject({ serviceId: null, confidence: 0 });
  });

  it("prioriza risco elétrico sobre sintomas concorrentes", () => {
    const result = triage("PC lento com SSD, cheiro de queimado e fumaça");
    expect(result).toMatchObject({
      urgency: "Crítica",
      serviceId: "placa_mae_energia",
    });
    expect(result.aiResponseText).toMatch(/não tente ligar novamente/);
  });

  it("não infla a confiança com repetição", () => {
    expect(triage("tela azul tela azul tela azul")).toEqual(
      triage("tela azul"),
    );
  });

  it("não devolve texto sensível do usuário", () => {
    expect(
      JSON.stringify(
        triage("tela azul, email sintético exemplo@example.invalid"),
      ),
    ).not.toContain("example.invalid");
  });
});
