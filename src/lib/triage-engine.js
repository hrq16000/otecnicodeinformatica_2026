/**
 * Triagem heurística local, sem dependências, rede ou estado persistente.
 * confidence é um índice de evidência (não uma probabilidade clínica/técnica).
 */
const RULES = [
  {
    serviceId: "manutencao_preventiva",
    serviceName: "Limpeza Completa + Troca de Pasta Térmica",
    estimatedCategory: "Hardware",
    urgency: "Alta",
    aiResponseText:
      "Calor excessivo ou ventilação insuficiente pode causar desligamentos. Uma avaliação do sistema de refrigeração ajuda a verificar se a manutenção preventiva é indicada.",
    signals: [
      [
        /\b(?:superaquec\w*|esquent\w*|aquecimento|muito quente|temperatura alta)\b/g,
        7,
      ],
      [/\b(?:pasta termica|limpeza interna|manutencao preventiva)\b/g, 8],
      [
        /\b(?:cooler|ventoinha) (?:barulh\w*|alto|alta|no maximo|parad\w*)\b/g,
        5,
      ],
      [/\b(?:deslig\w* sozinh\w*|desligando|desliga do nada)\b/g, 3],
    ],
  },
  {
    serviceId: "placa_mae_energia",
    serviceName: "Diagnóstico de placa e alimentação",
    estimatedCategory: "Hardware",
    urgency: "Alta",
    aiResponseText:
      "A falha de partida ou de imagem pode envolver alimentação, memória, vídeo ou placa. É necessário avaliar o equipamento antes de definir a causa.",
    signals: [
      [
        /\b(?:nao liga|nao da (?:video|imagem)|sem (?:video|imagem)|nao da sinal|nao da boot|nao inicia|nao inicializa|sem boot|tela preta)\b/g,
        8,
      ],
      [/\b(?:placa mae|fonte queimada|curto circuito|curto na placa)\b/g, 8],
      [/\b(?:cooler gira|ventoinha gira|liga mas|liga e nao)\b/g, 3],
    ],
  },
  {
    serviceId: "sistema_formatacao",
    serviceName: "Diagnóstico e manutenção do sistema",
    estimatedCategory: "Software",
    urgency: "Média",
    aiResponseText:
      "Lentidão, erros ou travamentos podem ter causas no sistema, nos programas ou no hardware. A avaliação ajuda a identificar a origem antes de indicar formatação ou outro serviço.",
    signals: [
      [
        /\b(?:tela azul|bsod|virus|malware|ransomware|format\w*|windows com erro|erro no sistema)\b/g,
        8,
      ],
      [
        /\b(?:apps? nao abre\w*|programas? nao abre\w*|trav\w*|reinicia\w*)\b/g,
        5,
      ],
      [/\b(?:lentidao|lent[oa]s?|demora muito)\b/g, 4],
    ],
  },
  {
    serviceId: "upgrade_desempenho",
    serviceName: "Avaliação de upgrade de SSD e memória",
    estimatedCategory: "Hardware",
    urgency: "Média",
    aiResponseText:
      "A capacidade de memória ou armazenamento pode limitar o desempenho. Vale avaliar o equipamento e os componentes compatíveis antes de definir um upgrade.",
    signals: [
      [
        /\b(?:ssd|memoria ram|upgrade|mais ram|aumentar memoria|trocar hd)\b/g,
        9,
      ],
      [
        /\b(?:lentidao cronica|lento ha meses|lento ha anos|demora desde sempre|melhorar desempenho)\b/g,
        8,
      ],
    ],
  },
  {
    serviceId: "tela_carcaca_dobradica",
    serviceName: "Avaliação de tela e estrutura",
    estimatedCategory: "Hardware",
    urgency: "Média",
    aiResponseText:
      "Os sinais de dano na imagem ou na estrutura podem envolver tela, conexões ou carcaça. A avaliação identifica os componentes que precisam de atenção.",
    signals: [
      [
        /\b(?:tela (?:quebrad\w*|trincad\w*|rachad\w*)|dobradic\w*|carcaca|linhas na tela|listras na tela|sem brilho)\b/g,
        9,
      ],
      [/\b(?:quebrou a tela|manchas na tela|tela piscando|tela sem luz)\b/g, 8],
    ],
  },
];

const DANGER =
  /\b(?:cheiro de queimado|fumaca|faiscas?|curto circuito|curto na placa|deu curto|em curto|pegou fogo|bateria estufada)\b/g;
const NEGATED_PREFIX =
  /\b(?:nao|sem|nunca|nem)\s+(?:(?:tem|esta|houve|sinto|ha|apresenta|fica|sai|solta)\s+)?$/;

function countEvidence(text, pattern) {
  for (const match of text.matchAll(pattern)) {
    const before = text.slice(Math.max(0, match.index - 45), match.index);
    if (!NEGATED_PREFIX.test(before)) return true;
  }
  return false;
}

function fallback() {
  return {
    serviceId: null,
    serviceName: "Avaliação técnica",
    estimatedCategory: "Indefinida",
    urgency: "Média",
    aiResponseText:
      "Ainda não há detalhes suficientes para sugerir um serviço. Qual é o equipamento e o que acontece quando você tenta usá-lo?",
    confidence: 0,
  };
}

/** @param {string} description */
export function triage(description) {
  if (typeof description !== "string") return fallback();
  const normalized = description
    .slice(0, 1200)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s,.!?;]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return fallback();

  if (countEvidence(normalized, DANGER)) {
    const { serviceId, serviceName, estimatedCategory } = RULES[1];
    return {
      serviceId,
      serviceName,
      estimatedCategory,
      urgency: "Crítica",
      aiResponseText:
        "Há um possível risco elétrico ou térmico. Interrompa o uso e não tente ligar novamente nem abrir o equipamento; procure avaliação técnica.",
      confidence: 0.95,
    };
  }

  const ranked = RULES.map(({ signals, ...service }) => ({
    service,
    score: signals.reduce(
      (sum, [pattern, weight]) =>
        sum + (countEvidence(normalized, pattern) ? weight : 0),
      0,
    ),
  })).sort((a, b) => b.score - a.score);
  const [first, second] = ranked;
  // Evidência fraca ou empate: uma pergunta vale mais que uma sugestão errada.
  if (first.score < 4 || first.score - second.score < 2) return fallback();
  const confidence =
    Math.round(
      Math.min(
        0.95,
        0.45 + 0.035 * first.score + 0.02 * (first.score - second.score),
      ) * 100,
    ) / 100;
  return { ...first.service, confidence };
}

export default triage;
