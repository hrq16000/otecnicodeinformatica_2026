import { createServerFn } from "@tanstack/react-start";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output } from "ai";
import { z } from "zod";

/** Serviços existentes no portal — a IA só pode indicar um destes (nenhuma URL nova). */
import { SERVICOS_IA } from "./diagnosticoCatalogo.js";
type ServicoSlug = keyof typeof SERVICOS_IA;
import {
  complete,
  diagnosticoLocal,
  type DiagnosticoIa,
} from "./diagnosticoLocal";

export { SERVICOS_IA } from "./diagnosticoCatalogo.js";
export type { DiagnosticoIa } from "./diagnosticoLocal";
const SLUGS = Object.keys(SERVICOS_IA) as [ServicoSlug, ...ServicoSlug[]];

const Input = z.object({ descricao: z.string().trim().min(10).max(1200) });
const OutputSchema = z.object({
  servico: z.enum(SLUGS),
  motivo: z.string().max(600),
  verificacaoSegura: z.string().max(400),
  modalidade: z.enum(["remoto", "domicilio", "coleta"]),
  urgencia: z.enum(["baixa", "media", "alta"]),
});

export const sugerirServico = createServerFn({ method: "POST" })
  .validator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<DiagnosticoIa> => {
    const key = process.env["LOVABLE_API_KEY"]?.trim();
    if (!key) {
      const fallback = diagnosticoLocal(data.descricao);
      if (fallback) return fallback;
      throw new Error("Serviço de IA não configurado.");
    }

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
        output: Output.object({ schema: OutputSchema }),
        maxRetries: 0,
        // O SDK pode receber erros que incluem o payload. Não o reproduzir em logs.
        onError: () => {},
        system:
          "Você é a triagem de O Técnico de Informática. Leia o sintoma descrito pelo visitante e escolha o serviço mais adequado da lista. " +
          "Responda em português do Brasil, tom humano e direto. 'motivo': até 2 frases explicando a escolha. " +
          "'verificacaoSegura': 1 verificação simples e segura que o próprio visitante pode fazer (nunca desativar antivírus, Secure Boot ou UAC; nunca abrir o equipamento). " +
          "'urgencia': alta se há risco de perda de dados, cheiro de queimado, vírus/golpe ativo ou trabalho parado; media se o uso está prejudicado; baixa se é incômodo ou melhoria. " +
          "Não repita texto livre, nomes, dados pessoais ou credenciais do visitante. Não cite preços, prazos, garantias nem prometa resultado. Serviços: " +
          JSON.stringify(SERVICOS_IA),
        prompt: data.descricao,
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            store: false,
          },
        },
      });
      return complete(OutputSchema.parse(await result.output));
    } catch (e) {
      const status =
        typeof e === "object" && e !== null && "statusCode" in e
          ? e.statusCode
          : undefined;
      const msg = e instanceof Error ? e.message : "";
      if (status === 429 || msg.includes("429"))
        throw new Error(
          "Muitas consultas agora. Tente novamente em instantes.",
        );
      if (status === 402 || msg.includes("402"))
        throw new Error("A análise automática está indisponível no momento.");
      throw new Error("Não foi possível analisar agora.");
    }
  });
