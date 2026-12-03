import {
  SERVICOS_IA,
  GUIDANCE,
  slugForName,
  hasElectricalRisk,
} from "./diagnosticoCatalogo.js";
type ServicoSlug = keyof typeof SERVICOS_IA;
type HybridDiagnosis = import("./diagnosticoCatalogo.js").HybridDiagnosis;

export type DiagnosticoIa = {
  servico: ServicoSlug;
  nome: string;
  href: string;
  motivo: string;
  verificacaoSegura: string;
  modalidade: "remoto" | "domicilio" | "coleta";
  urgencia: "baixa" | "media" | "alta";
};

type Suggestion = Omit<DiagnosticoIa, "nome" | "href">;

export const complete = (suggestion: Suggestion): DiagnosticoIa => ({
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

  if (hasElectricalRisk(description)) {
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

/** Motor puro, síncrono, sem persistência/rede; compartilhado entre cliente e servidor. */
export function diagnosticoLocal(description: string): DiagnosticoIa | null {
  const suggestion = localSuggestion(description);
  return suggestion ? complete(suggestion) : null;
}

export function fromHybridDiagnosis(
  value: HybridDiagnosis,
): DiagnosticoIa | null {
  const servico = slugForName(value.serviceName);
  if (!servico) return null;
  return complete({
    servico,
    motivo: value.cause,
    verificacaoSegura: value.aiResponse,
    modalidade: GUIDANCE[servico].modality,
    urgencia:
      value.urgency === "Baixa"
        ? "baixa"
        : value.urgency === "Média"
          ? "media"
          : "alta",
  });
}
