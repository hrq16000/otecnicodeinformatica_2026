/**
 * Motor de inferência local, standalone (ESM), sem rede ou dependências.
 * O score mede somente evidência textual, não a probabilidade de diagnóstico.
 * IDs são locais e estáveis; não são slugs de serviço do catálogo comercial.
 * Nenhuma chamada de rede, persistência, coleta de analytics ou abertura de WhatsApp.
 */
const MAX_INPUT_LENGTH = 1200;
const STOPWORDS = new Set([
  "a",
  "o",
  "as",
  "os",
  "um",
  "uma",
  "uns",
  "umas",
  "de",
  "do",
  "dos",
  "das",
  "em",
  "no",
  "na",
  "nos",
  "nas",
  "com",
  "para",
  "pra",
  "por",
  "pelo",
  "pela",
  "meu",
  "minha",
  "meus",
  "minhas",
  "seu",
  "sua",
  "eu",
  "ele",
  "ela",
  "que",
]);
const COLORS = Object.freeze({
  Baixa: "green",
  Média: "yellow",
  Alta: "orange",
  Crítica: "red",
});
// Não estimar horas sem avaliação real, nem prometer prazo ou resultado.
const ESTIMATED_HOURS = "A definir após avaliação";
// Um relato não determina a modalidade nem o orçamento. O funil canônico
// aplica a política comercial (incluindo mínimo de coleta e peças).
const PRICE_RANGE = "A definir após avaliação";
export const AI_USER_MESSAGE = "ai:user-message";
export const AI_DIAGNOSTICO_CONCLUIDO = "ai:diagnostico-concluido";

// Cada grupo de sinônimos pontua no máximo uma vez. Frases específicas pesam
// mais que palavras ambíguas; o padrão corresponde aos tokens sem stopwords.
const RULES = [
  {
    serviceId: "manutencao_preventiva",
    serviceName: "Manutenção Preventiva Térmica",
    category: "preventiva",
    urgency: "Alta",
    aiFeedbackText:
      "Calor excessivo, ruído ou desligamentos podem ter relação com ventilação e refrigeração. A avaliação técnica verifica se limpeza e manutenção térmica são indicadas.",
    signals: [
      [
        /\b(?:superaquec\w*|esquent\w*|aquecimento|fervendo|muito quente|temperatura alta)\b/g,
        9,
      ],
      [/\b(?:pasta termica|limpeza interna|manutencao preventiva)\b/g, 9],
      [/\b(?:cooler|ventoinha) (?:barulh\w*|alto|alta|maximo|parad\w*)\b/g, 7],
      [/\b(?:cooler|ventoinha)\b/g, 2],
      [/\bquent[ea]s?\b/g, 5],
      [/\b(?:barulh\w*|ruido)\b/g, 5],
      [
        /\b(?:deslig\w* sozinh\w*|desligando|desliga nada|desliga repente)\b/g,
        5,
      ],
    ],
  },
  {
    serviceId: "upgrade_desempenho",
    serviceName: "Upgrade para SSD NVMe + Otimização",
    category: "hardware",
    urgency: "Média",
    aiFeedbackText:
      "A lentidão pode envolver armazenamento, memória ou processos do sistema. Vale identificar o gargalo e verificar a compatibilidade antes de decidir por SSD, clonagem ou formatação.",
    signals: [
      [
        /\b(?:ssd|nvme|sata|memoria ram|upgrade|mais ram|aumentar memoria|trocar hd)\b/g,
        9,
      ],
      [
        /\b(?:100 disco|disco 100|pouco espaco|armazenamento cheio|demora (?:muito )?ligar)\b/g,
        9,
      ],
      [
        /\b(?:lentidao cronica|lent[oa] ha (?:meses|anos)|demora desde sempre|melhorar desempenho)\b/g,
        8,
      ],
      [/\b(?:lentidao|lent[oa]s?|trav\w*|demora muito)\b/g, 5],
      [/\bhd\b/g, 5],
    ],
  },
  {
    serviceId: "sistema_formatacao",
    serviceName: "Formatação Limpa com Backup Seguro",
    category: "software",
    urgency: "Média",
    aiFeedbackText:
      "Erros, reinicializações ou comportamento inesperado podem ter origem no sistema, nos programas ou no hardware. Antes de indicar formatação, é importante verificar a causa e preservar os arquivos.",
    signals: [
      [
        /\b(?:tela azul|bsod|virus|malware|ransomware|windows corrompid\w*|windows erro|erro sistema)\b/g,
        10,
      ],
      [
        /\b(?:propagand\w*|pop up|popups|format\w*|nao abre nada|apps? nao abre\w*|programas? nao abre\w*)\b/g,
        8,
      ],
      [/\b(?:reinicia\w*|reinicio)\b/g, 6],
    ],
  },
  {
    serviceId: "placa_mae_energia",
    serviceName: "Reparo Avançado de Placa-Mãe / Energia",
    category: "eletronica",
    urgency: "Crítica",
    aiFeedbackText:
      "A falha de partida ou de imagem pode envolver alimentação, memória, vídeo ou placa. Uma avaliação técnica é necessária para identificar a origem; não significa que a placa-mãe esteja necessariamente danificada.",
    signals: [
      [
        /\b(?:nao liga|nao da (?:video|imagem|sinal|boot)|sem (?:video|imagem|boot)|nao inicia|nao inicializa|led pisca (?:e )?apaga)\b/g,
        10,
      ],
      [
        /\b(?:placa mae|fonte queimad\w*|curto circuito|curto placa|raio)\b/g,
        8,
      ],
      [/\b(?:tela preta|tela escura)\b/g, 6],
      [/\b(?:cooler gira|ventoinha gira)\b/g, 3],
    ],
  },
  {
    serviceId: "tela_carcaca_dobradica",
    serviceName: "Troca de Tela / Reparo de Carcaça",
    category: "hardware",
    urgency: "Baixa",
    aiFeedbackText:
      "Os sinais descritos podem envolver a tela, conexões ou a estrutura. Se a tela estiver preta, confirme se o equipamento inicia e tem som antes de concluir que a tela está danificada. A avaliação define se troca ou reparo são indicados.",
    signals: [
      [
        /\b(?:tela (?:preta|escura) (?:som|audio)|display (?:quebrad\w*|trincad\w*)|tampa (?:nao fecha|quebrad\w*|trincad\w*))\b/g,
        14,
      ],
      [
        /\b(?:tela (?:quebrad\w*|trincad\w*|rachad\w*)|dobradic\w*|carcaca|linhas? tela|listras? tela|sem brilho)\b/g,
        10,
      ],
      [/\b(?:quebrou tela|manchas tela|tela piscando|tela sem luz)\b/g, 9],
      [/\b(?:tela preta|tela escura)\b/g, 8],
    ],
  },
];

const ENERGY = RULES.find((rule) => rule.serviceId === "placa_mae_energia");
const DANGER =
  /\b(?:cheir\w* (?:da )?queimad\w*|fumaca|faiscas?|curto circuito|curto placa|deu curto|curto eletrico|pegou fogo|bateria estufad\w*|caiu agua|molhou|derram\w* (?:agua|liquido)|descarga eletrica|caiu raio|raio caiu|apos raio|depois raio|atingid\w* raio)\b/g;
const NEGATED_PREFIX =
  /\b(?:nao|sem|nunca|nem)\s+(?:(?:tem|tenho|esta|estava|houve|sinto|senti|ha|apresenta|fica|sai|solta|percebo|percebi)\s+)?$/;

// Preserve a única coordenação relevante para a negação de sinais de risco:
// "sem cheiro de queimado e fumaça" não equivale a fumaça presente.
const NEGATED_DANGER_COORDINATION =
  /\b(?:sem|nao (?:tem|tenho|ha|houve|sinto|senti))\s+(?:cheir\w* (?:da )?queimad\w*|fumaca|faiscas?)\s+(?:e|nem)\s*$/;

/** Normaliza e tokeniza por cláusula, mantendo as negações e os contrastes. */
function tokenize(input) {
  if (typeof input !== "string") return [];
  return input
    .slice(0, MAX_INPUT_LENGTH)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[,.!?;:\n]+|\b(?:mas|porem|contudo|entretanto)\b/)
    .map((clause) =>
      (clause.match(/[a-z0-9]+/g) ?? [])
        .filter((token) => !STOPWORDS.has(token))
        .join(" "),
    )
    .filter(Boolean);
}

function hasEvidence(clauses, pattern) {
  for (const clause of clauses) {
    for (const match of clause.matchAll(pattern)) {
      // Uma negação anterior ao sinal suprime o sinal positivo.
      // Padrões intrinsecamente negativos, como "nao liga", continuam válidos.
      const before = clause.slice(Math.max(0, match.index - 80), match.index);
      if (NEGATED_PREFIX.test(before)) continue;
      if (pattern === DANGER && NEGATED_DANGER_COORDINATION.test(before))
        continue;
      return true;
    }
  }
  return false;
}

/** Risco físico imediato é distinto da prioridade crítica de uma falha de boot. */
export function hasImmediateRisk(userInputText) {
  return hasEvidence(tokenize(userInputText), DANGER);
}

function result(rule, confidenceScore, aiFeedbackText = rule.aiFeedbackText) {
  return {
    serviceId: rule.serviceId,
    serviceName: rule.serviceName,
    category: rule.category,
    urgency: rule.urgency,
    urgencyColor: COLORS[rule.urgency],
    aiFeedbackText,
    estimatedHours: ESTIMATED_HOURS,
    priceRange: PRICE_RANGE,
    confidenceScore,
  };
}

function fallback() {
  // O enum público não possui "indefinida": hardware é somente o grupo
  // neutro de encaminhamento; confidenceScore=0 e serviceId sinalizam lacuna.
  return result(
    {
      serviceId: "avaliacao_tecnica",
      serviceName: "Avaliação técnica",
      category: "hardware",
      urgency: "Média",
      aiFeedbackText:
        "Ainda não há detalhes suficientes para indicar a categoria ou o serviço. Qual é o equipamento e o que acontece quando você tenta usá-lo?",
    },
    0,
  );
}

export class AITriageEngine {
  /** @param {string} userInputText */
  analyze(userInputText) {
    const clauses = tokenize(userInputText);
    if (!clauses.length) return fallback();

    // Risco explícito tem precedência sobre todos os outros sinais.
    if (hasEvidence(clauses, DANGER)) {
      return result(
        ENERGY,
        0.95,
        "Há um possível risco elétrico ou térmico. Interrompa o uso e não tente ligar novamente nem abrir o equipamento; procure avaliação técnica.",
      );
    }

    // Tela preta isolada aponta ao display apenas preliminarmente; contexto
    // de partida, sem indicação de áudio, aumenta a suspeita elétrica/boot.
    const blackScreen = hasEvidence(clauses, /\b(?:tela preta|tela escura)\b/g);
    const powerContext = hasEvidence(
      clauses,
      /\b(?:liga|ligou|ligando|boot|inicia|iniciou)\b/g,
    );
    const hasSound = hasEvidence(clauses, /\b(?:som|audio)\b/g);
    const ranked = RULES.map((rule) => ({
      rule,
      score: rule.signals.reduce(
        (score, [pattern, weight]) =>
          score + (hasEvidence(clauses, pattern) ? weight : 0),
        rule === ENERGY && blackScreen && powerContext && !hasSound ? 6 : 0,
      ),
    })).sort((a, b) => b.score - a.score);
    const [first, second] = ranked;
    // Sinais fracos ou empate não justificam sugerir uma intervenção.
    if (first.score < 4 || first.score - second.score < 2) return fallback();

    const confidenceScore =
      Math.round(
        Math.min(
          0.95,
          0.45 + 0.035 * first.score + 0.02 * (first.score - second.score),
        ) * 100,
      ) / 100;
    return result(first.rule, confidenceScore);
  }
}

const defaultEngine = new AITriageEngine();
const subscriptions = new WeakMap();

function browserTarget() {
  return typeof window === "undefined" ? undefined : window;
}

/** Retorna a classificação e emite somente o resultado estruturado e estático.
 * Nunca reproduz texto do visitante no evento de saída.
 */
export function analyzeAndDispatch(userInputText, target = browserTarget()) {
  const triageResult = defaultEngine.analyze(userInputText);
  if (target && typeof target.dispatchEvent === "function") {
    const EventClass = target.CustomEvent ?? globalThis.CustomEvent;
    if (typeof EventClass === "function") {
      target.dispatchEvent(
        new EventClass(AI_DIAGNOSTICO_CONCLUIDO, {
          detail: Object.freeze({ ...triageResult }),
        }),
      );
    }
  }
  return triageResult;
}

/** Instala um listener por target, inclusive em remount/React StrictMode.
 * Entrada: string ou { text: string }; suporta o alias legado da Frente 1.
 * A presença do evento não confirma dados, não abre o funil e não registra lead.
 * Retorna cleanup idempotente. SSR e importação Node não instalam listeners.
 */
export function installAITriageEvents(target = browserTarget()) {
  if (
    !target ||
    typeof target.addEventListener !== "function" ||
    typeof target.removeEventListener !== "function"
  )
    return () => {};
  let subscription = subscriptions.get(target);
  if (!subscription) {
    const onMessage = (event) => {
      const detail = event.detail;
      const input =
        typeof detail === "string"
          ? detail
          : detail && typeof detail.text === "string"
            ? detail.text
            : undefined;
      if (typeof input !== "string" || !input.trim()) return;
      analyzeAndDispatch(input, target);
    };
    subscription = { count: 0, onMessage };
    target.addEventListener(AI_USER_MESSAGE, onMessage);
    target.addEventListener("chat:user-submit", onMessage);
    subscriptions.set(target, subscription);
  }
  subscription.count++;
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    subscription.count--;
    if (subscription.count === 0) {
      target.removeEventListener(AI_USER_MESSAGE, subscription.onMessage);
      target.removeEventListener("chat:user-submit", subscription.onMessage);
      subscriptions.delete(target);
    }
  };
}

export default AITriageEngine;
