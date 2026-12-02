import { createServerFn } from "@tanstack/react-start";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText, Output } from "ai";
import { z } from "zod";

/** Serviços existentes no portal — a IA só pode indicar um destes (nenhuma URL nova). */
export const SERVICOS_IA = {
  "computador-lento": "Computador lento",
  "computador-nao-liga": "Computador não liga",
  formatacao: "Formatação do computador",
  "manutencao-de-computador": "Manutenção de computador",
  "manutencao-de-notebook": "Manutenção de notebook",
  "upgrade-ssd-ram": "Upgrade de SSD e memória",
  "remocao-de-virus": "Remoção de vírus",
  "recuperacao-de-dados": "Recuperação de dados",
  "redes-e-wifi": "Redes e Wi-Fi",
  "conserto-monitor": "Conserto de monitor",
  "conserto-placa": "Conserto de placa",
  "pc-gamer": "PC gamer",
  "montagem-de-pc": "Montagem de PC",
  "suporte-home-office": "Suporte para home office",
  "suporte-tecnico-empresarial": "Suporte técnico para empresas",
} as const;

type ServicoSlug = keyof typeof SERVICOS_IA;
const SLUGS = Object.keys(SERVICOS_IA) as [ServicoSlug, ...ServicoSlug[]];

export type DiagnosticoIa = {
  servico: ServicoSlug;
  nome: string;
  href: string;
  motivo: string;
  verificacaoSegura: string;
  modalidade: "remoto" | "domicilio" | "coleta";
  urgencia: "baixa" | "media" | "alta";
};

const Input = z.object({ descricao: z.string().trim().min(10).max(1200) });
const OutputSchema = z.object({
  servico: z.enum(SLUGS),
  motivo: z.string().max(600),
  verificacaoSegura: z.string().max(400),
  modalidade: z.enum(["remoto", "domicilio", "coleta"]),
  urgencia: z.enum(["baixa", "media", "alta"]),
});

type Suggestion = z.infer<typeof OutputSchema>;
const complete = (suggestion: Suggestion): DiagnosticoIa => ({
  ...suggestion,
  nome: SERVICOS_IA[suggestion.servico],
  href: `/servicos/${suggestion.servico}`,
});

/** Fallback single-shot, conservador, sem rede e sem persistência. Apenas
 * sinais reconhecíveis; ambiguidades seguem para a triagem manual. */
function localSuggestion(description: string): Suggestion | null {
  const text = description
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const notebook = /\b(notebook|laptop)\b/.test(text);
  const maintenance = notebook
    ? "manutencao-de-notebook"
    : "manutencao-de-computador";
  const local = (
    servico: ServicoSlug,
    motivo: string,
    verificacaoSegura: string,
    modalidade: Suggestion["modalidade"],
    urgencia: Suggestion["urgencia"] = "media",
  ): Suggestion => ({
    servico,
    motivo: `Análise local, sem IA: ${motivo} A confirmação depende da avaliação técnica.`,
    verificacaoSegura,
    modalidade,
    urgencia,
  });

  if (
    /cheiro de queimad|fumaca|faisca|curto[- ]circuito|molhou|derramou liquido/.test(
      text,
    )
  ) {
    return local(
      "conserto-placa",
      "Há sinal de possível dano elétrico.",
      "Não tente ligar ou abrir o equipamento. Desconecte a alimentação se for seguro.",
      "coleta",
      "alta",
    );
  }
  if (
    /nao (liga|inicia|da video)|sem video|tela preta (ao ligar|sem iniciar)/.test(
      text,
    )
  ) {
    return local(
      "computador-nao-liga",
      "É necessária avaliação de energia ou inicialização.",
      "Observe se há LEDs ou sons, sem abrir o equipamento.",
      "coleta",
    );
  }
  if (
    /superaquec|esquent|pasta termica|temperatura (alta|elevada)/.test(text)
  ) {
    return local(
      maintenance,
      "O sintoma indica possível problema térmico.",
      "Interrompa o uso se houver aquecimento excessivo ou desligamento inesperado.",
      "domicilio",
    );
  }
  if (
    /tela (quebrada|rachada|trincada)|linhas na tela|dobradica|carcaca (quebrada|rachada)/.test(
      text,
    )
  ) {
    return local(
      notebook
        ? "manutencao-de-notebook"
        : /\bmonitor\b/.test(text)
          ? "conserto-monitor"
          : "manutencao-de-computador",
      "Há indicação de uma falha física que precisa ser inspecionada.",
      "Evite pressionar a tela ou forçar a abertura do equipamento.",
      "coleta",
    );
  }
  if (/ransomware|virus|malware|golpe ativo/.test(text)) {
    return local(
      "remocao-de-virus",
      "Pode haver uma ocorrência de segurança.",
      "Não informe senhas nem execute programas desconhecidos.",
      "domicilio",
      "alta",
    );
  }
  if (
    /perdi (meus )?arquivos|arquivos (sumiram|apagados)|hd (estalando|com ruido)|recuperar (meus )?(dados|arquivos)/.test(
      text,
    )
  ) {
    return local(
      "recuperacao-de-dados",
      "A prioridade é preservar os dados.",
      "Evite gravar novos arquivos ou formatar a unidade.",
      "coleta",
      "alta",
    );
  }
  if (
    /\b(upgrade|trocar|instalar|aumentar)\b.{0,40}\b(ssd|ram|memoria)\b/.test(
      text,
    )
  ) {
    return local(
      "upgrade-ssd-ram",
      "Há uma necessidade explícita de melhoria de hardware.",
      "Anote o modelo do equipamento, se estiver acessível.",
      "coleta",
      "baixa",
    );
  }
  if (
    /tela azul|windows (trava|travando)|programas? nao abre|apps? nao abre|travamento/.test(
      text,
    )
  ) {
    return local(
      maintenance,
      "A falha pode estar no sistema ou em componentes.",
      "Anote a mensagem de erro, sem reinstalar o sistema.",
      "domicilio",
    );
  }
  if (/formatar|formatacao|reinstalar (o )?windows/.test(text)) {
    return local(
      "formatacao",
      "Há uma solicitação relacionada ao sistema.",
      "Não formate antes de verificar a cópia dos arquivos importantes.",
      "domicilio",
    );
  }
  if (
    /\b(lento|lenta|lentidao)\b/.test(text) &&
    !/nao (esta |ficou )?lent[oa]/.test(text)
  ) {
    return local(
      "computador-lento",
      "A lentidão pode ter diferentes causas.",
      "Observe quais programas estão abertos, sem alterar configurações de segurança.",
      "domicilio",
    );
  }
  if (
    /wi[- ]?fi (cai|lento|nao conecta)|internet (cai|lenta|nao conecta)|sem internet/.test(
      text,
    )
  ) {
    return local(
      "redes-e-wifi",
      "O sintoma envolve conectividade.",
      "Confira se outros dispositivos também apresentam a falha.",
      "domicilio",
    );
  }
  return null;
}

export const sugerirServico = createServerFn({ method: "POST" })
  .validator((d: unknown) => Input.parse(d))
  .handler(async ({ data }): Promise<DiagnosticoIa> => {
    const key = process.env["LOVABLE_API_KEY"]?.trim();
    if (!key) {
      const fallback = localSuggestion(data.descricao);
      if (fallback) return complete(fallback);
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
