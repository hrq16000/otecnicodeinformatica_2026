import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  TriagemChatInput,
  TriagemChatOutput,
} from "../triagemChat.functions";

const mocks = vi.hoisted(() => ({
  createOpenAI: vi.fn(),
  responses: vi.fn(),
  streamText: vi.fn(),
}));

vi.mock("@ai-sdk/openai", () => ({ createOpenAI: mocks.createOpenAI }));
vi.mock("ai", async (importOriginal) => ({
  ...(await importOriginal<typeof import("ai")>()),
  streamText: mocks.streamText,
}));

// Exercita validator + handler da server fn sem transporte HTTP.
vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => ({
    validator: (parse: (value: unknown) => unknown) => ({
      handler:
        (handle: (ctx: { data: unknown }) => unknown) =>
        async ({ data }: { data: unknown }) =>
          handle({ data: parse(data) }),
    }),
  }),
}));

import { triagemChat, triagemChatOutputSchema } from "../triagemChat.functions";

const user = (content: string) => ({ role: "user" as const, content });
const assistant = (content: string) => ({
  role: "assistant" as const,
  content,
});

function model(output: TriagemChatOutput) {
  mocks.streamText.mockReturnValue({ output: Promise.resolve(output) });
}

function chat(
  mensagens: TriagemChatInput["mensagens"],
  known?: TriagemChatInput["known"],
) {
  return triagemChat({ data: { mensagens, known } });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("LOVABLE_API_KEY", "fake-unit-test-key");
  mocks.createOpenAI.mockReturnValue({ responses: mocks.responses });
  mocks.responses.mockReturnValue("mock-model");
});

afterEach(() => vi.unstubAllEnvs());

describe("triagemChat", () => {
  it("classifica notebook com tela preta sem nova pergunta", async () => {
    model({
      pronto: true,
      proximaPergunta: null,
      extracao: {
        equipment: "pc",
        symptom: "tela-teclado-bateria",
        tipo: "notebook",
        liga: "nao-sei",
        modalidade: "remoto",
      },
    });
    const result = await chat([user("notebook liga mas tela preta")]);
    expect(result).toMatchObject({
      pronto: true,
      proximaPergunta: null,
      extracao: { equipment: "pc", tipo: "notebook", modalidade: "coleta" },
    });
    expect(["nao-liga-placa", "tela-teclado-bateria"]).toContain(
      result.extracao.symptom,
    );
    expect(mocks.responses).toHaveBeenCalledWith("openai/gpt-6-astra");
    expect(mocks.streamText).toHaveBeenCalledWith(
      expect.objectContaining({
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            store: false,
          },
        },
        experimental_telemetry: { isEnabled: false },
      }),
    );
  });

  it("conclui classificação de hardware sem inventar estado de inicialização", async () => {
    model({
      pronto: true,
      proximaPergunta: null,
      extracao: { equipment: "pc", symptom: "nao-liga-placa" },
    });
    const result = await chat([
      user("notebook liga mas tela preta e ventoinha barulhenta"),
    ]);
    expect(result.pronto).toBe(true);
    expect(result.proximaPergunta).toBeNull();
    expect(result.extracao.liga).toBeUndefined();
  });

  it("traduz status capturado pelo stream quando a promessa falha genericamente", async () => {
    mocks.streamText.mockImplementation(
      (options: { onError: (event: { error: unknown }) => void }) => {
        options.onError({ error: { statusCode: 429 } });
        return { output: Promise.reject(new Error("Saída ausente")) };
      },
    );
    await expect(chat([user("computador lento")])).rejects.toThrow(
      "Muitas consultas agora.",
    );
  });

  it("pergunta se o computador lento inicializa quando liga ainda é desconhecido", async () => {
    model({
      pronto: false,
      proximaPergunta: "O computador liga?",
      extracao: { equipment: "pc", symptom: "virus-lentidao" },
    });
    const result = await chat([user("computador muito lento")], {
      liga: undefined,
    });
    expect(result.pronto).toBe(false);
    expect(result.proximaPergunta).toBe(
      "O computador liga e inicia o Windows normalmente?",
    );
    expect(result.extracao.liga).toBeUndefined();
  });

  it("limita descrição vaga a duas perguntas e encerra na terceira chamada", async () => {
    model({ pronto: false, proximaPergunta: "O que quebrou?", extracao: {} });
    const mensagens: TriagemChatInput["mensagens"] = [user("está quebrado")];
    const primeira = await chat(mensagens);
    expect(primeira).toMatchObject({
      pronto: false,
      proximaPergunta: "Qual equipamento está com problema?",
    });

    mensagens.push(assistant(primeira.proximaPergunta!), user("não sei dizer"));
    const segunda = await chat(mensagens);
    expect(segunda).toMatchObject({
      pronto: false,
      proximaPergunta: "É um computador, TV, celular ou outro equipamento?",
    });

    mensagens.push(
      assistant(segunda.proximaPergunta!),
      user("não tenho certeza"),
    );
    const terceira = await chat(mensagens);
    expect(terceira).toMatchObject({
      pronto: true,
      proximaPergunta: null,
      extracao: { equipment: "outro" },
    });
    expect(terceira.extracao.urgencia).toBeUndefined();
  });

  it("reconhece Microsoft Surface, sem criar o ID tablet", async () => {
    model({
      pronto: false,
      proximaPergunta: "Qual é o defeito?",
      extracao: { equipment: "surface" },
    });
    const result = await chat([user("tablet Microsoft Surface Pro 9")]);
    expect(result.extracao.equipment).toBe("surface");
    expect(result.motivo).toContain("Surface");
  });

  it("descarta IDs inválidos, localidades e motivo livre com PII", async () => {
    model({
      pronto: true,
      proximaPergunta: null,
      extracao: {
        equipment: "pc",
        symptom: "inventado",
        liga: "sim",
        tipo: "tablet",
        servicoSlug: "inexistente",
        localidade: "Rua particular",
      },
      motivo: "Contato pessoa@example.com",
    });
    const result = await chat([user("computador")], {
      localidade: "Rua particular",
      urgencia: "alta",
    });
    expect(result.pronto).toBe(false);
    expect(result.extracao).toMatchObject({ equipment: "pc" });
    for (const key of [
      "symptom",
      "liga",
      "tipo",
      "urgencia",
      "servicoSlug",
      "localidade",
    ] as const) {
      expect(result.extracao[key]).toBeUndefined();
    }
    expect(result.motivo).not.toContain("example.com");
    expect(mocks.streamText.mock.calls[0][0].system).not.toContain(
      "Rua particular",
    );
  });

  it("rejeita equipamento inventado inclusive campos dependentes", async () => {
    model({
      pronto: true,
      proximaPergunta: null,
      extracao: {
        equipment: "tablet-inventado",
        symptom: "virus-lentidao",
        liga: "liga-normal",
      },
    });
    const result = await chat([user("está quebrado")]);
    expect(result.pronto).toBe(false);
    expect(result.extracao.equipment).toBeUndefined();
    expect(result.extracao.symptom).toBeUndefined();
    expect(result.extracao.liga).toBeUndefined();
  });

  it("o schema de saída aceita apenas as três urgências, e rejeita urgência inválida do modelo", async () => {
    const base = { pronto: true, proximaPergunta: null };
    for (const urgencia of ["72h", "semana", "sem-pressa"]) {
      expect(
        triagemChatOutputSchema.safeParse({ ...base, extracao: { urgencia } })
          .success,
      ).toBe(true);
    }
    expect(
      triagemChatOutputSchema.safeParse({
        ...base,
        extracao: { urgencia: "alta" },
      }).success,
    ).toBe(false);
    mocks.streamText.mockReturnValue({
      output: Promise.resolve({
        ...base,
        extracao: { equipment: "pc", urgencia: "alta" },
      }),
    });
    await expect(chat([user("computador lento")])).rejects.toThrow(
      "Não foi possível analisar agora.",
    );
  });

  it("preserva catálogo de dados conhecidos diante de sugestão incompatível", async () => {
    model({
      pronto: true,
      proximaPergunta: null,
      extracao: {
        equipment: "pc",
        symptom: "virus-lentidao",
        urgencia: "sem-pressa",
      },
    });
    const result = await chat([user("problema de tela")], {
      equipment: "tv",
      symptom: "sem-imagem",
      urgencia: "72h",
    });
    expect(result.extracao).toMatchObject({
      equipment: "tv",
      symptom: "sem-imagem",
      urgencia: "72h",
      modalidade: "coleta",
    });
  });

  it("falha fechado sem chave e não invoca modelo", async () => {
    vi.stubEnv("LOVABLE_API_KEY", "");
    await expect(chat([user("computador lento")])).rejects.toThrow(
      "Serviço de IA não configurado.",
    );
    expect(mocks.createOpenAI).not.toHaveBeenCalled();
    expect(mocks.streamText).not.toHaveBeenCalled();
  });

  it.each([
    [429, "Muitas consultas agora."],
    [402, "A análise automática está indisponível"],
  ])("trata HTTP %s sem revelar erro bruto", async (status, message) => {
    mocks.streamText.mockImplementation(() => ({
      output: Promise.reject(
        Object.assign(new Error("detalhe privado"), { statusCode: status }),
      ),
    }));
    await expect(chat([user("computador lento")])).rejects.toThrow(message);
  });

  it("rejeita mais de seis mensagens antes do gateway", async () => {
    await expect(
      chat(Array.from({ length: 7 }, () => user("teste"))),
    ).rejects.toThrow();
    expect(mocks.streamText).not.toHaveBeenCalled();
  });
});
