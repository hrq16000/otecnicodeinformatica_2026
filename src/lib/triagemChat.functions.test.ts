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
  triagemChatDisponivel,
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
    expect(mocks.streamText).not.toHaveBeenCalled();
    expect(result.entrada?.status).toBe("local");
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
      const result = await invoke("problema de descrição sintética");
      expect(result).toMatchObject({ pronto: true, proximaPergunta: null, extracao: {}, entrada: { status: "invalid-response" } });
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

  it("sem chave, mantém os campos locais e encerra sem chamar modelo", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "");
    expect(await invoke("notebook com comportamento estranho")).toMatchObject({
      pronto: true, proximaPergunta: null, extracao: { equipment: "pc", tipo: "notebook" }, entrada: { status: "unavailable" },
    });
    expect(mocks.createOpenAI).not.toHaveBeenCalled();
    expect(mocks.streamText).not.toHaveBeenCalled();
  });

  it.each([
    ["429", "rate-limited"],
    ["402", "quota"],
    [
      "erro com dado sintético@example.invalid",
      "invalid-response",
    ],
  ])("mensagens de falha saneadas: %s", async (message, expected) => {
    mocks.streamText.mockImplementation(() => ({
      output: Promise.reject(new Error(message)),
    }));
    const result = await invoke("notebook com comportamento estranho");
    expect(result).toMatchObject({ pronto: true, extracao: { equipment: "pc", tipo: "notebook" }, entrada: { status: expected } });
    expect(JSON.stringify(result)).not.toContain("example.invalid");
  });

  it("recusa motivo e pergunta livres, sem ecoar PII", async () => {
    mocks.streamText.mockReturnValue({
      output: Promise.resolve({
        ...model(),
        motivo: "sintético@example.invalid",
      }),
    });
    expect(await invoke("notebook com comportamento estranho")).toMatchObject({ entrada: { status: "invalid-response" }, pronto: true });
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

describe("F1: dossiê versionado e minimização", () => {
  it("contato completo utiliza catálogo local, sem gateway, com cidade/UF/bairro e janela explícita", async () => {
    const result = await invoke("Meu notebook liga, mas está com tela preta. Estou no Água Verde, em Curitiba, PR, e preciso nesta semana.");
    expect(result).toMatchObject({ pronto: true, extracao: { equipment: "pc", liga: "liga-nao-inicia", tipo: "notebook", urgency: "semana", modalidade: "coleta", localidade: "Água Verde, Curitiba" }, entrada: {
      version: 1, status: "local", locality: { city: "Curitiba", uf: "PR", ibge: "4106902", neighborhood: "Água Verde" },
      provenance: { equipment: { source: "explicit", confirmed: false }, modality: { source: "derived", confirmed: false } },
    } });
    expect(mocks.streamText).not.toHaveBeenCalled();
  });

  it("usa modelo apenas quando necessário, filtra PII e impede que o modelo determine a modalidade", async () => {
    mocks.streamText.mockReturnValue({ output: Promise.resolve(model({
      equipment: "pc", symptom: "windows-sistema", liga: "liga-normal", urgencia: "media", servicoSlug: "formatacao",
    })) });
    const result = await invoke("Notebook com problema estranho. Meu nome é Pessoa Privada. Email: pessoa@example.invalid. Rua Particular, 123. CPF: 123.456.789-00. Estou em Curitiba, PR.");
    expect(result).toMatchObject({ extracao: { equipment: "pc", symptom: "windows-sistema", modalidade: "visita", localidade: "Curitiba, PR" }, entrada: { status: "ai", provenance: { symptom: { source: "ai", confirmed: false } } } });
    const args = mocks.streamText.mock.calls[0][0];
    expect(args).toMatchObject({ maxRetries: 0, experimental_telemetry: { isEnabled: false }, providerOptions: { openai: { store: false } } });
    const prompt = String(args.prompt);
    for (const secret of ["Pessoa", "Privada", "example", "Particular", "123", "Curitiba"]) expect(prompt).not.toContain(secret);
  });

  it("resposta curta à pergunta de funcionamento é preservada como confirmada", async () => {
    const result = await triagemChat({ data: { mensagens: [user("computador lento"), assistant("O computador liga normalmente?"), user("Sim")], known: {} } });
    expect(result).toMatchObject({ pronto: true, extracao: { liga: "liga-normal", modalidade: "visita" }, entrada: { provenance: { "fields.liga": { source: "confirmed", confirmed: true } } } });
    expect(mocks.streamText).not.toHaveBeenCalled();
  });
});

it("preserva confirmação de funcionamento mesmo após outra resposta", async () => {
  const result = await triagemChat({ data: { mensagens: [
    user("computador lento"), assistant("O computador liga normalmente?"), user("Sim"),
    assistant("O problema impede você de usar o equipamento?"), user("Preciso nesta semana"),
  ], known: {} } });
  expect(result).toMatchObject({ pronto: true, proximaPergunta: null, entrada: {
    questionsAsked: 2, technical: { functioning: "liga-normal", urgency: "semana" },
    provenance: { "fields.liga": { source: "confirmed", confirmed: true } },
  } });
});
