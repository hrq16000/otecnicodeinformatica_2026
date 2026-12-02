/** Catálogo compartilhado; fonte única dos serviços usados pela triagem. */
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
};

Object.freeze(SERVICOS_IA);

/** O modelo seleciona a orientação aprovada; não pode gerar instruções
 * operacionais livres, preços, promessas, dados pessoais ou links. */
const item = (cause, aiResponse, modality) =>
  Object.freeze({ cause, aiResponse, modality });
export const GUIDANCE = Object.freeze({
  "computador-lento": item(
    "A lentidão pode estar associada ao sistema ou aos recursos do equipamento.",
    "Observe quais programas estão abertos, sem alterar proteções do sistema.",
    "domicilio",
  ),
  "computador-nao-liga": item(
    "A falha pode envolver alimentação ou inicialização.",
    "Observe se há luzes ou sons, sem abrir o equipamento.",
    "coleta",
  ),
  formatacao: item(
    "Pode ser necessária uma avaliação do sistema operacional.",
    "Não formate antes de verificar a cópia dos arquivos importantes.",
    "domicilio",
  ),
  "manutencao-de-computador": item(
    "O sintoma pode estar relacionado a componentes ou ao sistema.",
    "Anote o comportamento observado e interrompa o uso se houver aquecimento excessivo.",
    "domicilio",
  ),
  "manutencao-de-notebook": item(
    "O notebook pode apresentar uma falha física ou de funcionamento.",
    "Interrompa o uso se houver aquecimento excessivo ou desligamento inesperado.",
    "coleta",
  ),
  "upgrade-ssd-ram": item(
    "Pode haver uma limitação de armazenamento ou memória.",
    "Anote o modelo do equipamento, se estiver acessível.",
    "coleta",
  ),
  "remocao-de-virus": item(
    "Pode haver uma ocorrência de segurança.",
    "Não informe senhas nem execute programas desconhecidos.",
    "domicilio",
  ),
  "recuperacao-de-dados": item(
    "A prioridade pode ser preservar os dados do dispositivo.",
    "Evite gravar novos arquivos ou formatar a unidade.",
    "coleta",
  ),
  "redes-e-wifi": item(
    "O sintoma pode envolver conectividade ou configuração de rede.",
    "Confira se outros dispositivos também apresentam a falha.",
    "domicilio",
  ),
  "conserto-monitor": item(
    "A falha pode envolver a tela ou o sinal de vídeo.",
    "Evite pressionar a tela ou abrir o equipamento.",
    "coleta",
  ),
  "conserto-placa": item(
    "Pode haver uma falha elétrica que requer inspeção técnica.",
    "Não tente ligar ou abrir o equipamento. Desconecte a alimentação se for seguro.",
    "coleta",
  ),
  "pc-gamer": item(
    "O desempenho pode depender da configuração ou do estado dos componentes.",
    "Anote em quais atividades o problema acontece.",
    "domicilio",
  ),
  "montagem-de-pc": item(
    "A situação pode requerer avaliação de compatibilidade entre componentes.",
    "Separe as informações de modelo dos componentes, sem desmontá-los.",
    "coleta",
  ),
  "suporte-home-office": item(
    "A dificuldade pode envolver o funcionamento do ambiente de trabalho.",
    "Anote quais aplicativos ou conexões apresentam a falha.",
    "domicilio",
  ),
  "suporte-tecnico-empresarial": item(
    "A ocorrência pode envolver o ambiente de trabalho e seus sistemas.",
    "Relate o impacto sem compartilhar credenciais ou informações confidenciais.",
    "domicilio",
  ),
});
export const URGENCIES = Object.freeze(["Baixa", "Média", "Alta", "Crítica"]);
export const slugForName = (name) =>
  Object.keys(SERVICOS_IA).find((slug) => SERVICOS_IA[slug] === name);

export function isHybridDiagnosis(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  if (
    Object.keys(value).sort().join(",") !==
    "aiResponse,cause,serviceName,urgency"
  )
    return false;
  const slug = slugForName(value.serviceName);
  return Boolean(
    slug &&
    URGENCIES.includes(value.urgency) &&
    value.cause === GUIDANCE[slug].cause &&
    value.aiResponse === GUIDANCE[slug].aiResponse,
  );
}

export function hasElectricalRisk(description) {
  const text = description
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return /cheiro de queimad|fumaca|faisca|curto[- ]circuito|molhou|derramou liquido/.test(
    text,
  );
}
