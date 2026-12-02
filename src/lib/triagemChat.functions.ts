import { createServerFn } from "@tanstack/react-start";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output } from "ai";
import { z } from "zod";
import {
  EQUIPMENTS,
  URGENCY_OPTIONS,
  EMPTY_ANSWERS,
} from "./funnel/triageConfig";
import { determineServiceRoute } from "./funnel/triageMachine";
import { SERVICOS_IA } from "./diagnosticoIa.functions";

export { sugerirServico } from "./diagnosticoIa.functions";

export const triagemChatInputSchema = z.object({
  mensagens: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      }),
    )
    .max(6),
  known: z
    .object({
      equipment: z.string().optional(),
      symptom: z.string().optional(),
      liga: z.string().optional(),
      urgencia: z.string().optional(),
      localidade: z.string().optional(),
      servicoSlug: z.string().optional(),
    })
    .optional(),
});

export const triagemChatOutputSchema = z.object({
  proximaPergunta: z.string().nullable(),
  extracao: z.object({
    equipment: z.string().optional(),
    symptom: z.string().optional(),
    liga: z.string().optional(),
    tipo: z.string().optional(),
    urgencia: z.enum(["72h", "semana", "sem-pressa"]).optional(),
    modalidade: z.enum(["remoto", "domicilio", "coleta"]).optional(),
    localidade: z.string().optional(),
    servicoSlug: z.string().optional(),
  }),
  pronto: z.boolean(),
  motivo: z.string().optional(),
});

export type TriagemChatInput = z.infer<typeof triagemChatInputSchema>;
export type TriagemChatOutput = z.infer<typeof triagemChatOutputSchema>;
type Extracao = TriagemChatOutput["extracao"];
type Known = NonNullable<TriagemChatInput["known"]>;

const SYSTEM = `Você é a triagem conversacional de O Técnico de Informática.\x20
Regras inegociáveis:
1. Faça NO MÁXIMO 1 pergunta por turno. Só pergunte o que falta para preencher equipamento+sintoma+urgência. Se a descrição já cobre tudo, retorne pronto=true SEM pergunta.
2. NUNCA faça mais de 2 turnos. Na 3ª chamada, retorne sempre pronto=true com o melhor palpite possível.
3. Devolva APENAS valores que existem no catálogo EQUIPMENTS/sintomas/urgências de triageConfig.ts. Nunca invente IDs. Se o usuário mencionar algo fora do catálogo, peça clarificação ou use 'outro'.
4. NUNCA cite preços, prazos, garantias ou prometa resultados.
5. NUNCA recomende desativar antivírus, Secure Boot, UAC ou abrir o equipamento.
6. Tom humano, direto, pt-BR. Curto.
7. Campo 'motivo': explique em 1 frase por que escolheu aquele equipamento/sintoma (para telemetria).`;

const CATALOGO = EQUIPMENTS.map((eq) => ({
  id: eq.id,
  label: eq.label,
  sintomas: eq.symptomField.options ?? [],
  campos: eq.identityFields
    .filter((f) => f.id === "liga" || f.id === "tipo")
    .map((f) => ({ id: f.id, options: f.options ?? [] })),
}));

function equipamento(value?: string) {
  return EQUIPMENTS.find((eq) => eq.id === value);
}

function opcao(value: string | undefined, options?: { value: string }[]) {
  return options?.some((o) => o.value === value) ? value : undefined;
}

function urgencia(value?: string): Extracao["urgencia"] {
  const parsed =
    triagemChatOutputSchema.shape.extracao.shape.urgencia.safeParse(value);
  return parsed.success && URGENCY_OPTIONS.some((o) => o.value === parsed.data)
    ? parsed.data
    : undefined;
}

function servico(value?: string) {
  return value && Object.prototype.hasOwnProperty.call(SERVICOS_IA, value)
    ? value
    : undefined;
}

/** Apenas IDs do catálogo atravessam essa fronteira. Localidade não é inferida. */
function validarExtracao(raw: Extracao, known: Known = {}): Extracao {
  const eq = equipamento(known.equipment) ?? equipamento(raw.equipment);
  const knownCompativel = !known.equipment || known.equipment === eq?.id;
  const rawCompativel = !raw.equipment || raw.equipment === eq?.id;
  const fromKnown = knownCompativel ? known : {};
  const fromRaw = rawCompativel ? raw : {};
  const field = (id: string) =>
    eq?.identityFields.find((f) => f.id === id)?.options;
  return {
    equipment: eq?.id,
    symptom:
      opcao(fromKnown.symptom, eq?.symptomField.options) ??
      opcao(fromRaw.symptom, eq?.symptomField.options),
    liga:
      opcao(fromKnown.liga, field("liga")) ??
      opcao(fromRaw.liga, field("liga")),
    tipo: opcao(fromRaw.tipo, field("tipo")),
    urgencia: urgencia(known.urgencia) ?? urgencia(raw.urgencia),
    servicoSlug: servico(known.servicoSlug) ?? servico(raw.servicoSlug),
  };
}

function pergunta(extracao: Extracao, turnos: number): string {
  if (!extracao.equipment) {
    return turnos === 0
      ? "Qual equipamento está com problema?"
      : "É um computador, TV, celular ou outro equipamento?";
  }
  if (!extracao.symptom)
    return "O que acontece quando você tenta usar o equipamento?";
  if (extracao.equipment === "pc" && !extracao.liga) {
    return "O computador liga e inicia o Windows normalmente?";
  }
  return "Você precisa de atendimento com urgência ou pode aguardar?";
}

/** A modalidade vem do motor, não de uma promessa do modelo. */
function modalidade(extracao: Extracao): Extracao["modalidade"] {
  const eq = equipamento(extracao.equipment);
  if (!eq) return undefined;
  if (
    !eq.forcedRoute &&
    (!extracao.symptom || (eq.id === "pc" && !extracao.liga))
  ) {
    return undefined;
  }
  const route = determineServiceRoute({
    ...EMPTY_ANSWERS,
    customerType: "residential",
    equipment: eq.id,
    symptom: extracao.symptom ?? null,
    fields: extracao.liga ? { liga: extracao.liga } : {},
  });
  if (route === "visita") return "domicilio";
  if (route === "remoto" || route === "coleta") return route;
  return undefined;
}

function concluir(
  raw: TriagemChatOutput,
  known: Known,
  turnos: number,
): TriagemChatOutput {
  const extracao = validarExtracao(raw.extracao, known);
  const limite = turnos >= 2;
  if (limite && !extracao.equipment) extracao.equipment = "outro";
  const eq = equipamento(extracao.equipment);
  const classificado = Boolean(eq && (extracao.symptom || eq.id === "outro"));
  const precisaLiga =
    eq?.id === "pc" &&
    !extracao.liga &&
    eq.symptomMeta[extracao.symptom ?? ""]?.route !== "coleta";
  // Pronto é handoff para o funil, nunca autorização para pular validações.
  // Se a IA já classificou o problema, o funil coleta a urgência que faltar.
  const pronto =
    limite ||
    (classificado &&
      !precisaLiga &&
      (raw.pronto || Boolean(extracao.urgencia)));
  extracao.modalidade = modalidade(extracao);

  const sintoma = eq?.symptomField.options?.find(
    (o) => o.value === extracao.symptom,
  );
  // Razão fixa derivada de catálogo: não encaminhar texto livre da IA à telemetria.
  const motivo = eq
    ? `Classificação no catálogo: ${eq.label}${sintoma ? `, ${sintoma.label}` : "; sintoma a confirmar"}.`
    : "A descrição ainda não permite identificar o equipamento.";

  return triagemChatOutputSchema.parse({
    pronto,
    proximaPergunta: pronto ? null : pergunta(extracao, turnos),
    extracao,
    motivo,
  });
}

function statusHttp(error: unknown): number | undefined {
  if (!error || typeof error !== "object") return undefined;
  if ("statusCode" in error && typeof error.statusCode === "number")
    return error.statusCode;
  if ("status" in error && typeof error.status === "number")
    return error.status;
  return undefined;
}

export const triagemChat = createServerFn({ method: "POST" })
  .validator((data: unknown) => triagemChatInputSchema.parse(data))
  .handler(async ({ data }): Promise<TriagemChatOutput> => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("Serviço de IA não configurado.");

    const turnos = data.mensagens.filter((m) => m.role === "assistant").length;
    const known = data.known ?? {};
    const knownSeguro = validarExtracao({}, known);

    let gatewayError: unknown;
    try {
      const lovable = createOpenAI({
        baseURL: "https://ai.gateway.lovable.dev/v1",
        apiKey: key,
        headers: {
          "Lovable-API-Key": key,
          "X-Lovable-AIG-SDK": "vercel-ai-sdk",
        },
      });

      const result = streamText({
        model: lovable.responses("openai/gpt-6-astra"),
        output: Output.object({ schema: triagemChatOutputSchema }),
        system:
          SYSTEM +
          "\nCatálogo: " +
          JSON.stringify({
            equipamentos: CATALOGO,
            urgencias: URGENCY_OPTIONS,
            servicos: SERVICOS_IA,
          }) +
          "\nDados já confirmados (não sobrescrever): " +
          JSON.stringify(knownSeguro) +
          (turnos >= 2
            ? "\nLimite atingido: pronto=true, proximaPergunta=null."
            : "") +
          "\nNão repita dados pessoais. Para outro, deixe symptom ausente; o funil coletará texto livre.",
        messages: data.mensagens,
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            store: false,
          },
        },
        maxRetries: 0,
        experimental_telemetry: { isEnabled: false },
        onError: ({ error }) => {
          // Captura apenas em memória para traduzir o status, sem log.
          gatewayError = error;
        },
      });
      const raw = triagemChatOutputSchema.parse(await result.output);
      return concluir(raw, known, turnos);
    } catch (error) {
      const cause = gatewayError ?? error;
      const status = statusHttp(cause);
      const message = cause instanceof Error ? cause.message : "";
      if (status === 429 || /\b429\b/.test(message)) {
        throw new Error(
          "Muitas consultas agora. Tente novamente em instantes.",
        );
      }
      if (status === 402 || /\b402\b/.test(message)) {
        throw new Error("A análise automática está indisponível no momento.");
      }
      throw new Error(
        "Não foi possível analisar agora. Continue para a triagem manual.",
      );
    }
  });
