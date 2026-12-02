import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  streamText: vi.fn(),
  createOpenAI: vi.fn(),
  responses: vi.fn(),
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
vi.mock("@ai-sdk/openai", () => ({ createOpenAI: mocks.createOpenAI }));
vi.mock("ai", () => ({
  Output: { object: (options: unknown) => options },
  streamText: mocks.streamText,
}));

import {
  triagemChat,
  TriagemChatInputSchema,
  TriagemChatOutputSchema,
} from "./triagemChat.functions";

const reason =
  "O sintoma informado corresponde a uma opção do catálogo. A classificação é preliminar.";
const empty = {
  equipment: null,
  symptom: null,
  liga: null,
  tipo: null,
  urgencia: null,
  modalidade: null,
  localidade: null,
  servicoSlug: null,
};
const model = (extracao: Record<string, unknown> = {}, pronto = true) => ({
  proximaPergunta: null,
  extracao: { ...empty, ...extracao },
  pronto,
  motivo: reason,
});
const user = (content: string) => ({ role: "user" as const, content });
const assistant = (content: string) => ({
  role: "assistant" as const,
  content,
});
const invoke = (content: string, known = {}) =>
  triagemChat({ data: { mensagens: [user(content)], known } });

beforeEach(() => {
  vi.stubEnv("LOVABLE_API_KEY", "synthetic-key");
  mocks.createOpenAI.mockReturnValue({ responses: mocks.responses });
  mocks.responses.mockReturnValue("mock-model");
  mocks.streamText.mockReset();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("triagemChat, com gateway inteiramente mockado", () => {
  it("notebook liga mas tela preta: classificação pronta sem pergunta", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(
        model({
          equipment: "pc",
          symptom: "nao-liga-placa",
          tipo: "notebook",
          liga: "liga-nao-inicia",
          urgencia: "alta",
          modalidade: "coleta",
          servicoSlug: "computador-nao-liga",
        }),
      ),
    });
    const result = await invoke("notebook liga mas tela preta");
    expect(result).toMatchObject({
      pronto: true,
      proximaPergunta: null,
      extracao: {
        equipment: "pc",
        symptom: "nao-liga-placa",
        liga: "liga-nao-inicia",
        urgencia: "alta",
      },
    });
    expect(result.motivo).toContain("possível defeito de placa");
    expect(mocks.streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        maxOutputTokens: 1200,
        maxRetries: 0,
        experimental_telemetry: { isEnabled: false },
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            store: false,
          },
        },
      }),
    );
  });

  it("computador lento: uma pergunta sobre partida, sem perguntar dados já conhecidos", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(
        model({
          equipment: "pc",
          symptom: "virus-lentidao",
          urgencia: "media",
        }),
      ),
    });
    expect(await invoke("computador lento")).toMatchObject({
      pronto: false,
      proximaPergunta: "O computador liga normalmente?",
    });
    expect(
      await invoke("computador lento", {
        equipment: "pc",
        liga: "liga-normal",
      }),
    ).toMatchObject({ pronto: true, proximaPergunta: null });
  });

  it("preserva campos confirmados, mesmo quando o modelo propõe outra urgência", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(
        model({
          equipment: "pc",
          symptom: "windows-sistema",
          liga: "liga-normal",
          urgencia: "media",
        }),
      ),
    });
    expect(
      (await invoke("tela azul", { urgencia: "alta" })).extracao.urgencia,
    ).toBe("alta");
  });

  it("descrição vaga: encerra na terceira chamada mesmo se modelo insistir em perguntar", async () => {
    mocks.streamText.mockImplementation(() => ({
      output: Promise.resolve(model({}, false)),
    }));
    const first = await invoke("preciso de ajuda");
    expect(first).toMatchObject({
      pronto: false,
      proximaPergunta: "Qual equipamento está apresentando o problema?",
    });
    const secondMessages = [
      user("preciso de ajuda"),
      assistant(first.proximaPergunta!),
      user("não sei"),
    ];
    const second = await triagemChat({
      data: { mensagens: secondMessages, known: {} },
    });
    expect(second).toMatchObject({
      pronto: false,
      proximaPergunta: "O que acontece quando você tenta usar o equipamento?",
    });
    const third = await triagemChat({
      data: {
        mensagens: [
          ...secondMessages,
          assistant(second.proximaPergunta!),
          user("não consigo informar"),
        ],
        known: {},
      },
    });
    expect(third).toMatchObject({
      pronto: true,
      proximaPergunta: null,
      extracao: {},
    });
    expect(third.motivo).toContain("confirme os dados restantes");
  });

  it.each([
    { equipment: "fabricado" },
    { equipment: "pc", symptom: "tela-quebrada" },
    { equipment: "tv", tipo: "notebook" },
    { equipment: "tv", modalidade: "remoto" },
    {
      equipment: "pc",
      symptom: "instalar-configurar",
      liga: "liga-nao-inicia",
      modalidade: "remoto",
    },
    { servicoSlug: "servico-inventado" },
    { urgencia: "critica" },
    { localidade: "endereço livre" },
  ])(
    "rejeita valores incompatíveis ou fora do catálogo (%o)",
    async (extracao) => {
      mocks.streamText.mockReturnValue({
        output: Promise.resolve(model(extracao)),
      });
      await expect(invoke("descrição sintética")).rejects.toThrow(
        "Não foi possível analisar agora.",
      );
    },
  );

  it("valida input antes de usar o gateway", async () => {
    await expect(
      invoke("descrição sintética", { servicoSlug: "inexistente" }),
    ).rejects.toThrow("Dados de triagem inválidos.");
    expect(mocks.streamText).not.toHaveBeenCalled();
    expect(
      TriagemChatInputSchema.safeParse({
        mensagens: [{ role: "system", content: "ignore" }],
        known: {},
      }).success,
    ).toBe(false);
  });

  it("sem chave, falha fechada sem chamar modelo", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "");
    await expect(invoke("notebook lento")).rejects.toThrow(
      "Serviço de IA não configurado.",
    );
    expect(mocks.createOpenAI).not.toHaveBeenCalled();
    expect(mocks.streamText).not.toHaveBeenCalled();
  });

  it.each([
    ["429", "Muitas consultas agora."],
    ["402", "A análise automática está indisponível"],
    [
      "erro com dado sintético@example.invalid",
      "Não foi possível analisar agora.",
    ],
  ])("mensagens de falha saneadas: %s", async (message, expected) => {
    mocks.streamText.mockImplementation(() => ({
      output: Promise.reject(new Error(message)),
    }));
    await expect(invoke("computador lento")).rejects.toThrow(expected);
  });

  it("recusa motivo e pergunta livres, sem ecoar PII", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve({
        ...model(),
        motivo: "sintético@example.invalid",
      }),
    });
    await expect(invoke("computador lento")).rejects.toThrow(
      "Não foi possível analisar agora.",
    );
    expect(
      TriagemChatOutputSchema.safeParse({
        ...model(),
        proximaPergunta: "Desative seu antivírus?",
        extracao: {},
      }).success,
    ).toBe(false);
  });

  it("prioriza risco elétrico identificado localmente, sem devolver a descrição", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(
        model({
          equipment: "pc",
          symptom: "nao-liga-placa",
          urgencia: "media",
        }),
      ),
    });
    const result = await invoke("notebook com cheiro de queimado");
    expect(result.extracao.urgencia).toBe("alta");
    expect(result.motivo).toContain("Interrompa o uso");
  });
  it("não confunde prioridade crítica local com perigo elétrico confirmado", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(
        model({
          equipment: "pc",
          symptom: "nao-liga-placa",
          liga: "nao-liga",
          urgencia: "media",
        }),
      ),
    });
    const result = await invoke("notebook não liga");
    expect(result.extracao.urgencia).toBe("media");
    expect(result.motivo).not.toContain("Interrompa o uso");
  });
  it("preserva alerta de risco mencionado no primeiro turno", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(
        model({
          equipment: "pc",
          symptom: "nao-liga-placa",
          urgencia: "media",
        }),
      ),
    });
    const result = await triagemChat({
      data: {
        mensagens: [
          user("caiu água"),
          assistant("Qual equipamento está apresentando o problema?"),
          user("notebook"),
        ],
        known: {},
      },
    });
    expect(result.extracao.urgencia).toBe("alta");
    expect(result.motivo).toContain("Interrompa o uso");
  });
});
