import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  streamText: vi.fn(),
  createOpenAI: vi.fn(),
  responses: vi.fn(),
  fetch: vi.fn(() => {
    throw new Error("Rede proibida nesta suíte unitária.");
  }),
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
  triagemChatDisponivel,
  TriagemChatInputSchema,
  TriagemChatOutputSchema,
} from "../triagemChat.functions";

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
  vi.stubGlobal("fetch", mocks.fetch);
  mocks.createOpenAI.mockReturnValue({ responses: mocks.responses });
  mocks.responses.mockReturnValue("mock-model");
  mocks.streamText.mockReset();
});
afterEach(() => {
  expect(mocks.fetch).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

describe("triagemChat, com gateway inteiramente mockado", () => {
  it.each(["notebook tela preta", "notebook liga mas tela preta"])(
    "%s: classificação pronta sem pergunta",
    async (description) => {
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
      const result = await invoke(description);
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
    },
  );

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

  it("known confirmado prevalece sobre equipamento sugerido incompatível", async () => {
    // O modelo propõe TV, mas não fornece dados dependentes desse equipamento.
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(model({ equipment: "tv", urgencia: "media" })),
    });
    const known = {
      equipment: "pc",
      symptom: "virus-lentidao",
      liga: "liga-normal",
      tipo: "notebook",
      urgencia: "alta",
    };
    const result = await invoke("computador lento", known);
    expect(result).toMatchObject({
      pronto: true,
      proximaPergunta: null,
      extracao: known,
    });
  });

  it("recusa merge se dados dependentes do modelo forem incompatíveis com known", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(model({ equipment: "pc", tipo: "notebook" })),
    });
    await expect(
      invoke("descrição sintética", { equipment: "tv" }),
    ).rejects.toThrow("Não foi possível analisar agora.");
  });

  it("descrição vaga: encerra na terceira chamada mesmo se modelo insistir em perguntar", async () => {
    mocks.streamText.mockImplementation(() => ({
      output: Promise.resolve(model({}, false)),
    }));
    const first = await invoke("está quebrado");
    expect(first).toMatchObject({
      pronto: false,
      proximaPergunta: "Qual equipamento está apresentando o problema?",
    });
    const secondMessages = [
      user("está quebrado"),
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

  it("terceiro relato: aceita outro quando classificado pelo modelo, sem inventar sintoma", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve(model({ equipment: "outro" }, false)),
    });
    const result = await triagemChat({
      data: {
        mensagens: [
          user("está quebrado"),
          assistant("Qual equipamento está apresentando o problema?"),
          user("é outro tipo de equipamento"),
          assistant("O que acontece quando você tenta usar o equipamento?"),
          user("não consigo explicar"),
        ],
        known: {},
      },
    });
    expect(result).toMatchObject({
      pronto: true,
      proximaPergunta: null,
      extracao: { equipment: "outro" },
    });
    expect(result.extracao.symptom).toBeUndefined();
    expect(result.extracao.urgencia).toBeUndefined();
  });

  it("severidade técnica alta é válida e null significa desconhecida", async () => {
    mocks.streamText
      .mockReturnValueOnce({
        output: Promise.resolve(
          model({
            equipment: "pc",
            symptom: "nao-liga-placa",
            urgencia: "alta",
          }),
        ),
      })
      .mockReturnValueOnce({
        output: Promise.resolve(
          model({ equipment: "pc", symptom: "virus-lentidao" }),
        ),
      });
    expect((await invoke("notebook não liga")).extracao.urgencia).toBe("alta");
    const result = await invoke("computador lento");
    expect(result.extracao.urgencia).toBeUndefined();
    expect(result.extracao).not.toHaveProperty("urgencia");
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
    { urgencia: "72h" },
    { urgencia: "sem-pressa" },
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

  it("capacidade pública retorna somente booleano sem chamar o gateway", async () => {
    expect(await triagemChatDisponivel({ data: {} })).toBe(true);
    vi.stubEnv("LOVABLE_API_KEY", "");
    expect(await triagemChatDisponivel({ data: {} })).toBe(false);
    expect(mocks.createOpenAI).not.toHaveBeenCalled();
    expect(mocks.streamText).not.toHaveBeenCalled();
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
    [
      "429: detalhe interno sintético@example.invalid",
      "Muitas consultas agora. Tente novamente em instantes.",
    ],
    [
      "402: detalhe interno sintético@example.invalid",
      "A análise automática está indisponível no momento.",
    ],
    [
      "erro com dado sintético@example.invalid",
      "Não foi possível analisar agora. Revise os dados no funil e tente novamente.",
    ],
  ])("mensagens de falha saneadas: %s", async (message, expected) => {
    mocks.streamText.mockImplementation(() => ({
      output: Promise.reject(new Error(message)),
    }));
    await expect(invoke("computador lento")).rejects.toEqual(
      new Error(expected),
    );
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
});
