import { describe, expect, it } from "vitest";
import AITriageEngine, {
  hasImmediateRisk,
  type TriageResult,
} from "./ai-triage-engine.js";
import { triage } from "./triage-engine.js";

const engine = new AITriageEngine();
const expected = {
  manutencao_preventiva: ["preventiva", "Alta", "orange"],
  upgrade_desempenho: ["hardware", "Média", "yellow"],
  sistema_formatacao: ["software", "Média", "yellow"],
  placa_mae_energia: ["eletronica", "Crítica", "red"],
  tela_carcaca_dobradica: ["hardware", "Baixa", "green"],
} as const;

describe("AITriageEngine: matriz técnica, pesos e contrato", () => {
  it.each([
    ["notebook esquentando e desligando", "manutencao_preventiva"],
    ["O cooler faz barulho", "manutencao_preventiva"],
    ["está fervendo", "manutencao_preventiva"],
    ["desliga sozinho", "manutencao_preventiva"],
    ["ventoinha alta", "manutencao_preventiva"],
    ["computador lento", "upgrade_desempenho"],
    ["demora pra ligar", "upgrade_desempenho"],
    ["100% disco", "upgrade_desempenho"],
    ["pouco espaço", "upgrade_desempenho"],
    ["travando muito", "upgrade_desempenho"],
    ["quero um SSD NVMe", "upgrade_desempenho"],
    ["tela azul quando abro jogo", "sistema_formatacao"],
    ["vírus no Windows", "sistema_formatacao"],
    ["propaganda toda hora", "sistema_formatacao"],
    ["não abre nada", "sistema_formatacao"],
    ["Windows corrompido", "sistema_formatacao"],
    ["reiniciando", "sistema_formatacao"],
    ["notebook não liga", "placa_mae_energia"],
    ["cheiro de queimado", "placa_mae_energia"],
    ["led pisca e apaga", "placa_mae_energia"],
    ["não dá sinal", "placa_mae_energia"],
    ["não dá vídeo mas o cooler gira", "placa_mae_energia"],
    ["caiu água", "placa_mae_energia"],
    ["raio", "placa_mae_energia"],
    ["tela preta com som", "tela_carcaca_dobradica"],
    ["display quebrado", "tela_carcaca_dobradica"],
    ["linha na tela", "tela_carcaca_dobradica"],
    ["dobradiça solta", "tela_carcaca_dobradica"],
    ["tampa não fecha", "tela_carcaca_dobradica"],
  ] as const)("classifica %s com contrato completo", (text, serviceId) => {
    const r: TriageResult = engine.analyze(text);
    const [category, urgency, urgencyColor] = expected[serviceId];
    expect(r).toEqual({
      serviceId,
      serviceName: expect.any(String),
      category,
      urgency,
      urgencyColor,
      aiFeedbackText: expect.any(String),
      estimatedHours: "A definir após avaliação",
      confidenceScore: expect.any(Number),
    });
    expect(r.confidenceScore).toBeGreaterThan(0.5);
    expect(r.confidenceScore).toBeLessThanOrEqual(0.95);
  });

  it.each([
    "",
    "preciso de ajuda",
    "por favor",
    "não está esquentando",
    "não tem cheiro de queimado",
    "não trava",
    "curto jogar",
    "cooler",
  ])("fallback sem inventar causa: %s", (text) => {
    expect(engine.analyze(text)).toMatchObject({
      serviceId: "avaliacao_tecnica",
      confidenceScore: 0,
    });
    expect(triage(text)).toMatchObject({
      serviceId: null,
      estimatedCategory: "Indefinida",
      confidence: 0,
    });
  });

  it("distingue falha de funcionamento de risco elétrico imediato", () => {
    expect(engine.analyze("notebook não liga").urgency).toBe("Crítica");
    expect(hasImmediateRisk("notebook não liga")).toBe(false);
    expect(hasImmediateRisk("não há cheiro de queimado")).toBe(false);
    expect(hasImmediateRisk("sem cheiro de queimado e fumaça")).toBe(false);
    expect(hasImmediateRisk("sem cheiro de queimado, mas saindo fumaça")).toBe(
      true,
    );
    expect(hasImmediateRisk("caiu água no notebook")).toBe(true);
    const risk = engine.analyze("SSD lento e caiu água");
    expect(risk).toMatchObject({
      serviceId: "placa_mae_energia",
      urgency: "Crítica",
      urgencyColor: "red",
    });
    expect(risk.aiFeedbackText).toMatch(/não tente ligar novamente/);
  });

  it("prioriza evidência específica sobre sinais inespecíficos", () => {
    expect(engine.analyze("tela azul travando").serviceId).toBe(
      "sistema_formatacao",
    );
    expect(engine.analyze("tela preta com som").serviceId).toBe(
      "tela_carcaca_dobradica",
    );
    expect(engine.analyze("não liga e tela quebrada").confidenceScore).toBe(0);
  });

  it("normaliza caixa, acentos e stopwords sem inflar repetição", () => {
    expect(engine.analyze("A TELA AZUL")).toEqual(engine.analyze("tela azul"));
    expect(engine.analyze("tela azul tela azul tela azul")).toEqual(
      engine.analyze("tela azul"),
    );
  });

  it("não devolve conteúdo fornecido, nem apresenta prazo inventado", () => {
    const r = engine.analyze("tela azul contato exemplo@example.invalid");
    expect(JSON.stringify(r)).not.toContain("example.invalid");
    expect(r.estimatedHours).toBe("A definir após avaliação");
  });

  it("compatibilidade sem segundo classificador", () => {
    const label = "tela preta com som";
    const r = engine.analyze(label);
    expect(triage(label)).toEqual({
      serviceId: r.serviceId,
      serviceName: r.serviceName,
      estimatedCategory: "Hardware",
      urgency: r.urgency,
      aiResponseText: r.aiFeedbackText,
      confidence: r.confidenceScore,
    });
  });
});
