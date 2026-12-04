import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sugerirServico } from "./diagnosticoIa.functions";

const { createOpenAI, streamText, responses } = vi.hoisted(() => ({
  createOpenAI: vi.fn(),
  streamText: vi.fn(),
  responses: vi.fn(),
}));

// Exercita o handler real; sem iniciar servidor, gateway ou requisição real.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    validator: (validate: (value: unknown) => unknown) => ({
      handler:
        (run: (input: { data: unknown }) => unknown) =>
        ({ data }: { data: unknown }) =>
          Promise.resolve().then(() => run({ data: validate(data) })),
    }),
  }),
}));
vi.mock("@ai-sdk/openai", () => ({ createOpenAI }));
vi.mock("ai", () => ({
  streamText,
  Output: { object: vi.fn((options) => options) },
}));

beforeEach(() => {
  vi.resetAllMocks();
  createOpenAI.mockReturnValue({ responses });
  vi.stubEnv("LOVABLE_API_KEY", "");
});
afterEach(() => vi.unstubAllEnvs());

const ask = (descricao: string) => sugerirServico({ data: { descricao } });

describe("Diagnóstico IA — fallback e gateway isolados", () => {
  it.each([
    [
      "Meu notebook está esquentando e desligando",
      "manutencao-de-notebook",
      "domicilio",
    ],
    ["Meu computador não liga, cooler gira", "computador-nao-liga", "coleta"],
    ["Notebook lento ao abrir os programas", "computador-lento", "domicilio"],
    ["Computador com cheiro de queimado", "conserto-placa", "coleta"],
    ["Quero instalar um SSD no desktop", "upgrade-ssd-ram", "coleta"],
    ["Notebook com tela quebrada", "manutencao-de-notebook", "coleta"],
  ])("sem env: %s", async (text, servico, modalidade) => {
    const result = await ask(text);
    expect(result).toMatchObject({
      servico,
      modalidade,
      href: `/servicos/${servico}`,
    });
    expect(result.motivo).toContain("Análise local, sem IA");
    expect(createOpenAI).not.toHaveBeenCalled();
    expect(streamText).not.toHaveBeenCalled();
  });

  it("sem env e sem correspondência: não inventa diagnóstico", async () => {
    await expect(
      ask("Tenho uma situação estranha que não sei descrever"),
    ).rejects.toThrow("Serviço de IA não configurado.");
    expect(createOpenAI).not.toHaveBeenCalled();
  });

  it("valida tamanho antes de contactar o gateway", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-local");
    await expect(ask("curto")).rejects.toThrow();
    await expect(ask("x".repeat(1201))).rejects.toThrow();
    expect(createOpenAI).not.toHaveBeenCalled();
  });

  it("gateway mockado: retorno do catálogo, POST, storage desativado, sem retry", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-local");
    streamText.mockReturnValue({
      output: Promise.resolve({
        servico: "computador-lento",
        motivo: "Sugestão preliminar.",
        verificacaoSegura: "Observe os programas abertos.",
        modalidade: "domicilio",
        urgencia: "media",
      }),
    });
    const res = await ask("Notebook está muito lento QA-SYNTHETIC");
    expect(res).toMatchObject({
      nome: "Computador lento",
      href: "/servicos/computador-lento",
    });
    expect(streamText).toHaveBeenCalledTimes(1);
    expect(streamText.mock.calls[0][0]).toMatchObject({
      prompt: "Notebook está muito lento QA-SYNTHETIC",
      maxRetries: 0,
      providerOptions: { openai: { store: false } },
    });
    expect(JSON.stringify(res)).not.toContain("QA-SYNTHETIC");
  });

  it.each([
    [429, "Muitas consultas agora. Tente novamente em instantes."],
    [402, "A análise automática está indisponível no momento."],
    [500, "Não foi possível analisar agora."],
  ])("sanitiza erro de gateway %s", async (statusCode, message) => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-local");
    streamText.mockImplementation(() => {
      throw Object.assign(new Error("QA-SYNTHETIC"), { statusCode });
    });
    await expect(ask("Notebook está muito lento")).rejects.toThrow(message);
    expect(streamText).toHaveBeenCalledTimes(1);
  });

  it("rejeita resposta fora do catálogo em vez de inventar rota", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "fixture-local");
    streamText.mockReturnValue({
      output: Promise.resolve({
        servico: "fake",
        motivo: "QA-SYNTHETIC",
        verificacaoSegura: "QA",
        modalidade: "remoto",
        urgencia: "alta",
      }),
    });
    await expect(ask("Notebook está muito lento")).rejects.toThrow(
      "Não foi possível analisar agora.",
    );
  });
});
