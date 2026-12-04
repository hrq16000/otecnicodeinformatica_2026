import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createOpenAI: vi.fn(),
  responses: vi.fn(),
  streamText: vi.fn(),
}));

vi.mock("@ai-sdk/openai", () => ({ createOpenAI: mocks.createOpenAI }));
vi.mock("ai", () => ({
  Output: { object: (options: unknown) => options },
  streamText: mocks.streamText,
}));
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    validator: (validate: (input: unknown) => unknown) => ({
      handler:
        (handle: (args: { data: unknown }) => unknown) =>
        async ({ data }: { data: unknown }) =>
          handle({ data: validate(data) }),
    }),
  }),
}));

import {
  triagemChat,
  triagemChatDisponivel,
  TriagemChatOutputSchema,
  type TriagemChatInput,
} from "../triagemChat.functions";

const input = (): TriagemChatInput => ({
  mensagens: [{ role: "user", content: "Notebook com comportamento estranho." }],
  known: {},
});

const modelOutput = (urgencia: unknown) => ({
  pronto: true,
  proximaPergunta: null,
  extracao: {
    equipment: "pc",
    symptom: "tela-teclado-bateria",
    liga: "liga-normal",
    tipo: "notebook",
    urgencia,
    modalidade: null,
    localidade: null,
    servicoSlug: null,
  },
  motivo:
    "O sintoma informado corresponde a uma opção do catálogo. A classificação é preliminar.",
});

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("LOVABLE_API_KEY", "synthetic-key");
  mocks.createOpenAI.mockReturnValue({ responses: mocks.responses });
  mocks.responses.mockReturnValue("mock-model");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("triagemChat — fronteira entre severidade técnica e janela comercial", () => {
  it.each(["baixa", "media", "alta"] as const)(
    "aceita a severidade técnica %s do modelo sem perguntar novamente",
    async (urgencia) => {
      mocks.streamText.mockReturnValue({
        output: Promise.resolve(modelOutput(urgencia)),
      });

      const result = await triagemChat({ data: input() });

      expect(result).toMatchObject({
        pronto: true,
        proximaPergunta: null,
        extracao: {
          equipment: "pc",
          symptom: "tela-teclado-bateria",
          urgencia,
        },
      });
      expect(TriagemChatOutputSchema.safeParse(result).success).toBe(true);
      expect(mocks.streamText).toHaveBeenCalledTimes(1);
    },
  );

  it.each(["72h", "semana", "sem-pressa"])(
    "rejeita a janela comercial %s quando recebida do modelo",
    async (urgencia) => {
      mocks.streamText.mockReturnValue({
        output: Promise.resolve(modelOutput(urgencia)),
      });

      const result = await triagemChat({ data: input() });
      expect(result).toMatchObject({ pronto: true, entrada: { status: "invalid-response" } });
      expect(result.extracao.urgencia).toBeUndefined();
      expect(result.extracao.urgency).toBeUndefined();
      expect(mocks.streamText).toHaveBeenCalledTimes(1);
    },
  );

  it.each(["72h", "semana", "sem-pressa"])(
    "rejeita a janela comercial %s em known antes de chamar IA",
    async (urgencia) => {
      await expect(
        triagemChat({ data: { ...input(), known: { urgencia } } }),
      ).rejects.toThrow("Dados de triagem inválidos.");

      expect(mocks.createOpenAI).not.toHaveBeenCalled();
      expect(mocks.responses).not.toHaveBeenCalled();
      expect(mocks.streamText).not.toHaveBeenCalled();
    },
  );

  it("trata uma chave composta apenas por espaços como ausente", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "   ");

    expect(await triagemChatDisponivel({ data: {} })).toBe(false);
    const result = await triagemChat({ data: input() });
    expect(result).toMatchObject({ pronto: true, entrada: { status: "unavailable" }, extracao: { equipment: "pc" } });
    expect(mocks.createOpenAI).not.toHaveBeenCalled();
    expect(mocks.responses).not.toHaveBeenCalled();
    expect(mocks.streamText).not.toHaveBeenCalled();
  });
});
