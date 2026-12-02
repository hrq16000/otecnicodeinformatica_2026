import type { DiagnosticoIa } from "@/lib/diagnosticoIa.functions";
import type { TriagePreset } from "@/lib/triagePreset";
import {
  EMPTY_ANSWERS,
  EQUIPMENTS,
  URGENCY_OPTIONS,
  getEquipment,
  type Field,
  type TriageAnswers,
} from "./triageConfig";
import {
  getDetailsFields,
  getIdentityFields,
  getSteps,
  normalizeAnswers,
  resetForEquipment,
  resetForSymptom,
  validateStep,
} from "./triageMachine";

export const CHAT_LOCATION = "home_diagnostico_ia";

/** Contrato plano do assistente. Modalidade/localidade são apenas informativas. */
export interface ExtracaoDoChat {
  equipment?: string;
  symptom?: string;
  liga?: string;
  tipo?: string;
  urgencia?: string;
  modalidade?: "remoto" | "domicilio" | "coleta";
  localidade?: string;
  servicoSlug?: string;
}

export type FieldOrigin = "chat" | "route_preset" | "user_confirmed";
export type ChatBridgeAnswers = TriageAnswers & {
  triagePreset?: {
    source: string;
    fieldOrigins?: Record<string, FieldOrigin>;
  };
};

/** Chat extraction is untrusted input, never a quote or consent. */
export interface ChatExtraction {
  customerType?: unknown;
  equipment?: unknown;
  symptom?: unknown;
  fields?: Record<string, unknown>;
  urgency?: unknown;
  description?: unknown;
  diagnosis?: unknown;
  category?: unknown;
  estimatedUrgency?: unknown;
  liga?: unknown;
  tipo?: unknown;
  urgencia?: unknown;
  modalidade?: unknown;
  localidade?: unknown;
  servicoSlug?: unknown;
}

/** Dados sugeridos e exibidos antes de o visitante confirmar o CTA.
 * Nenhum relato, localidade inferida, motivo, preço ou urgência de agenda. */
export type ConfirmedChatContext = {
  equipment: NonNullable<TriageAnswers["equipment"]>;
  symptom?: string;
  fields: { tipo?: string; liga?: string };
};

/** Validação na fronteira do evento, inclusive quando disparado externamente. */
export function confirmedChatContext(
  value: unknown,
): ConfirmedChatContext | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as {
    equipment?: unknown;
    symptom?: unknown;
    fields?: Record<string, unknown>;
    tipo?: unknown;
    liga?: unknown;
  };
  const equipment = EQUIPMENTS.find((item) => item.id === raw.equipment);
  if (!equipment || equipment.id === "outro") return undefined;
  const symptom = equipment.symptomField.options?.find(
    (option) => option.value === raw.symptom,
  )?.value;
  const fields: ConfirmedChatContext["fields"] = {};
  for (const key of ["tipo", "liga"] as const) {
    const incoming = raw.fields?.[key] ?? raw[key];
    const field = equipment.identityFields.find((item) => item.id === key);
    const valid = field?.options?.find((option) => option.value === incoming);
    if (valid) fields[key] = valid.value;
  }
  return { equipment: equipment.id, ...(symptom ? { symptom } : {}), fields };
}

/** Reusa o merge canônico da #532; somente dados confirmáveis, sem texto livre. */
export function applyConfirmedChat(
  answers: TriageAnswers,
  context: unknown,
  routePreset?: TriagePreset | null,
): TriageAnswers {
  const verified = confirmedChatContext(context);
  if (answers.customerType !== "residential" || !verified) return answers;
  if (
    (answers.equipment && answers.equipment !== verified.equipment) ||
    (answers.symptom &&
      verified.symptom &&
      answers.symptom !== verified.symptom) ||
    (answers.fields.tipo &&
      verified.fields.tipo &&
      answers.fields.tipo !== verified.fields.tipo)
  )
    return answers;
  // The visitor explicitly confirmed these IDs in the Home CTA. Never carry
  // replaceable suggestion metadata into the canonical editable/persisted form.
  return normalizeAnswers(
    applyChatExtraction(normalizeAnswers(answers), verified, { routePreset })
      .answers,
  );
}

type Suggestions = Pick<TriagePreset, "equipment" | "symptom">;
type MergeOptions = {
  routePreset?: TriagePreset | null;
  /** Only values known to have been suggested, not user-entered. Never infer
   * provenance from equality with a route or from restored legacy answers. */
  suggested?: Suggestions;
};

const bounded = (value: unknown, max = 1200) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";
const allowed = (field: Field, value: unknown): string => {
  const v = bounded(value);
  if (!v || v.length < (field.minLength ?? 1)) return "";
  if (field.type === "multi") {
    const values = [...new Set(v.split(",").map((s) => s.trim()))];
    return values.every((s) => field.options?.some((o) => o.value === s))
      ? values.join(",")
      : "";
  }
  if (field.options) return field.options.some((o) => o.value === v) ? v : "";
  return field.type === "text" || field.type === "textarea" ? v : "";
};

const validEquipment = (value: unknown) =>
  EQUIPMENTS.find((eq) => eq.id === value);
const matchesSuggestion = (
  value: string | null,
  suggestion: string | undefined,
) => Boolean(value && suggestion && value === suggestion);

/** Only catalog values can appear as symptom dimensions (never free text). */
export function catalogSymptom(answers: TriageAnswers): string | undefined {
  const eq = getEquipment(answers.equipment);
  if (eq?.symptomField.type === "textarea")
    return answers.symptom ? "outro" : undefined;
  return eq?.symptomField.options?.find((o) => o.value === answers.symptom)
    ?.value;
}

/** Explicit values > validated chat > validated route. Incompatible dependent
 * fields are reset by the same machine used for manual equipment changes. */
export function applyChatExtraction(
  answers: TriageAnswers,
  extraction: ChatExtraction,
  options: MergeOptions = {},
): {
  answers: ChatBridgeAnswers;
  triagePreset: TriagePreset;
  suggested: Suggestions;
} {
  let next = normalizeAnswers(answers);
  const previousOrigins = (answers as ChatBridgeAnswers).triagePreset
    ?.fieldOrigins;
  const origins: Record<string, FieldOrigin> = {};
  for (const [key, value] of Object.entries(previousOrigins ?? {})) {
    if (
      value === "chat" ||
      value === "route_preset" ||
      value === "user_confirmed"
    ) {
      origins[key] = value;
    }
  }
  // Sem prova de origem, uma resposta existente é do visitante.
  const replaceable = (key: string) =>
    origins[key] === "chat" || origins[key] === "route_preset";
  const inputs = { ...extraction.fields };
  for (const key of ["liga", "tipo"] as const) {
    if (extraction[key] !== undefined && inputs[key] === undefined)
      inputs[key] = extraction[key];
  }
  // Só o enum de agenda aceito pela máquina; nunca converter severidade IA.
  const urgency = extraction.urgency ?? extraction.urgencia;
  const suggested: Suggestions = {};
  const chatEq = validEquipment(extraction.equipment);
  const routeEq = validEquipment(options.routePreset?.equipment);
  const prior = options.suggested;
  const canReplaceEq =
    origins.equipment !== "user_confirmed" &&
    (replaceable("equipment") ||
      matchesSuggestion(next.equipment, prior?.equipment));
  const canReplaceSymptom =
    origins.symptom !== "user_confirmed" &&
    (replaceable("symptom") || matchesSuggestion(next.symptom, prior?.symptom));
  const forgetRemoved = (before: TriageAnswers, after: TriageAnswers) => {
    for (const key of Object.keys(before.fields)) {
      if (!Object.hasOwn(after.fields, key)) delete origins[key];
    }
  };

  if (
    !next.customerType &&
    (extraction.customerType === "residential" ||
      extraction.customerType === "business")
  ) {
    next = normalizeAnswers({ ...next, customerType: extraction.customerType });
  }

  if (next.customerType !== "business") {
    const chosen =
      !next.equipment || canReplaceEq
        ? (chatEq ?? getEquipment(next.equipment) ?? routeEq)
        : getEquipment(next.equipment);
    if (chosen) {
      const changed = next.equipment !== chosen.id;
      if (changed) {
        // Preserve notes written independently of equipment; machine clears
        // all equipment-dependent selections and acceptance.
        const before = next;
        next = {
          ...resetForEquipment(next, chosen.id),
          finalNotes: next.finalNotes,
        };
        forgetRemoved(before, next);
        delete origins.symptom;
        origins.equipment = chatEq?.id === chosen.id ? "chat" : "route_preset";
        suggested.equipment = chosen.id;
      } else if (canReplaceEq) {
        suggested.equipment = chosen.id;
      }
      // Never apply a symptom or equipment-specific answer from a different device.
      const compatible = !extraction.equipment || chatEq?.id === chosen.id;
      const chatSymptom = compatible
        ? allowed(
            chosen.symptomField,
            extraction.symptom ??
              (chosen.symptomField.type === "textarea"
                ? extraction.description
                : undefined),
          )
        : "";
      const routeSymptom =
        routeEq?.id === chosen.id
          ? allowed(chosen.symptomField, options.routePreset?.symptom)
          : "";
      const currentSymptom = allowed(chosen.symptomField, next.symptom);
      if (!currentSymptom || canReplaceSymptom || changed) {
        const symptom = chatSymptom || currentSymptom || routeSymptom;
        if (symptom && symptom !== next.symptom) {
          const before = next;
          next = resetForSymptom(next, symptom);
          forgetRemoved(before, next);
          origins.symptom = chatSymptom === symptom ? "chat" : "route_preset";
          suggested.symptom = symptom;
        } else if (symptom && canReplaceSymptom) {
          suggested.symptom = symptom;
        }
      }
      if (!allowed(chosen.symptomField, next.symptom)) {
        next = { ...next, symptom: null };
        delete origins.symptom;
      }

      const fields = { ...next.fields };
      next = { ...next, fields };
      const mayApplyDetails =
        compatible && (!extraction.symptom || chatSymptom === next.symptom);
      for (const field of getIdentityFields(next)) {
        if (field.id === "symptom") continue;
        if (fields[field.id]?.trim() && !replaceable(field.id)) continue;
        if (!compatible && field.id !== "nome" && field.id !== "bairro")
          continue;
        const value = allowed(field, inputs[field.id]);
        if (value) {
          fields[field.id] = value;
          origins[field.id] = "chat";
        }
      }
      if (mayApplyDetails) {
        for (const field of getDetailsFields(next)) {
          if (fields[field.id]?.trim() && !replaceable(field.id)) continue;
          const value = allowed(field, inputs[field.id]);
          if (value) {
            fields[field.id] = value;
            origins[field.id] = "chat";
          }
        }
      }
    }
  }
  // Qualification is neutral and is accepted only if explicitly extracted.
  for (const [key, min] of [
    ["nome", 2],
    ["bairro", 3],
  ] as const) {
    const value = bounded(extraction.fields?.[key], 160);
    if (!next.fields[key]?.trim() && value.length >= min) {
      next = { ...next, fields: { ...next.fields, [key]: value } };
      origins[key] = "chat";
    }
  }
  if (
    (!next.urgency || replaceable("urgency")) &&
    URGENCY_OPTIONS.some((o) => o.value === urgency)
  ) {
    next = { ...next, urgency: urgency as string };
    origins.urgency = "chat";
  }

  const description = bounded(extraction.description);
  const diagnosis = bounded(extraction.diagnosis, 200);
  const estimatedUrgency = bounded(extraction.estimatedUrgency, 20);
  const priority = ["baixa", "media", "alta"].includes(estimatedUrgency)
    ? (
        { baixa: "baixa", media: "média", alta: "alta" } as Record<
          string,
          string
        >
      )[estimatedUrgency]
    : undefined;
  const category = bounded(extraction.category, 100);
  const notes = [
    "Olá! Fiz a triagem no site.",
    description && !(next.equipment === "outro" && next.symptom === description)
      ? `Sintoma: ${description}`
      : "",
    diagnosis ? `Diagnóstico provável (IA): ${diagnosis}` : "",
    category && /^[a-z0-9-]+$/.test(category)
      ? `Categoria indicada: ${category}`
      : "",
    priority ? `Nível de urgência estimado (IA): ${priority}` : "",
    "Gostaria de agendar o atendimento.",
  ]
    .filter(Boolean)
    .join("\n");
  if ((description || diagnosis) && !next.finalNotes.includes(notes)) {
    next = {
      ...next,
      finalNotes: [next.finalNotes, notes].filter(Boolean).join("\n\n"),
    };
  }
  // A new diagnosis is not new acceptance; category/logistics gates are local
  // to the dialog and must also be revisited.
  next = { ...next, termsAccepted: {} };
  return {
    answers: Object.keys(origins).length
      ? { ...next, triagePreset: { source: "chat_ia", fieldOrigins: origins } }
      : next,
    triagePreset: {
      equipment: next.equipment ?? undefined,
      symptom: catalogSymptom(next),
      source: "chat_ia",
    },
    suggested,
  };
}

/** Ponto de abertura de um novo handoff: a modalidade calculada é uma
 * etapa informativa obrigatória; não pular diretamente a termos/revisão. */
export function firstMissingStep(answers: TriageAnswers): number {
  const steps = getSteps(answers);
  const missing = steps.findIndex(
    (name, index) =>
      name === "modality" ||
      name === "review" ||
      !validateStep(index, answers).ok,
  );
  return missing < 0 ? steps.length - 1 : missing;
}

/** Melhor esforço para retirar identificadores típicos, não anonimização
 * garantida. Usar somente no resumo técnico que o visitante poderá revisar. */
function limparPII(text: string): string {
  return text
    .replace(/(?:https?:\/\/|www\.)\S+/gi, "[link]")
    .replace(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi, "[email]")
    .replace(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, "[doc]")
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "[doc]")
    .replace(
      /(?:\+?55[\s.-]*)?(?:\(\d{2}\)|\b\d{2})[\s.-]*9?\d{4}[\s.-]*\d{4}\b/g,
      "[telefone]",
    )
    .trim()
    .slice(0, 600);
}

/** Prepara um rascunho puro, sem navegação, storage, analytics ou WhatsApp.
 * O ramo, a localidade e a modalidade continuam a ser decididos no funil. */
export function prepareFunilForChat(
  ext: ExtracaoDoChat,
  transcript: string,
): {
  answers: ChatBridgeAnswers;
  startStep: number;
} {
  // Lista explícita de propriedades: mesmo callers JS não podem enviar
  // localidade, modalidade, termos, preços ou campos não previstos pelo DTO.
  const { answers: prepared } = applyChatExtraction(EMPTY_ANSWERS, {
    equipment: ext.equipment,
    symptom: ext.equipment === "outro" ? undefined : ext.symptom,
    liga: ext.liga,
    tipo: ext.tipo,
    urgencia: ext.urgencia,
  });
  let answers: ChatBridgeAnswers = {
    ...prepared,
    triagePreset: prepared.triagePreset ?? {
      source: "chat_ia",
      fieldOrigins: {},
    },
  };
  const resumo = limparPII(transcript);
  if (resumo) {
    if (answers.equipment === "outro") {
      const preset = answers.triagePreset;
      answers = {
        ...resetForSymptom(answers, resumo),
        triagePreset: {
          source: "chat_ia",
          fieldOrigins: { ...preset?.fieldOrigins, symptom: "chat" },
        },
      };
    } else {
      answers = { ...answers, finalNotes: resumo };
    }
  }
  return { answers, startStep: firstMissingStep(answers) };
}

const SERVICE_SYMPTOM: Partial<Record<DiagnosticoIa["servico"], string>> = {
  "computador-lento": "virus-lentidao",
  "computador-nao-liga": "nao-liga-placa",
  "conserto-placa": "nao-liga-placa",
  formatacao: "windows-sistema",
  "upgrade-ssd-ram": "trocar-componente",
  "remocao-de-virus": "virus-lentidao",
  "recuperacao-de-dados": "recuperar-arquivos",
  "montagem-de-pc": "trocar-componente",
  "conserto-monitor": "tela-teclado-bateria",
};

/** Adapter for the current single-message diagnostic. AI service is a
 * suggestion; power state/type are derived only from unambiguous text.
 * Never translate AI severity into the visitor's scheduling preference. */
export function extractDiagnosticChat(
  result: DiagnosticoIa,
  description: string,
): ChatExtraction {
  const normalized = description
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  const notebook = /\b(notebook|laptop)\b/.test(normalized);
  const desktop = /\b(desktop)\b/.test(normalized);
  const pc = notebook || desktop || /\b(computador|pc)\b/.test(normalized);
  const fields: Record<string, string> = {};
  if (notebook && !desktop) fields.tipo = "notebook";
  if (desktop && !notebook) fields.tipo = "desktop";
  // Avoid guesses for intermittent failures, screen-only failures,
  // boot problems, or contradictory power descriptions.
  if (
    pc &&
    /\b(?:notebook|laptop|computador|pc|desktop)\s+nao\s+liga\b/.test(
      normalized,
    ) &&
    !/\b(?:as vezes|tela|monitor|windows|sistema|mas liga|volta a ligar|ligou)\b/.test(
      normalized,
    )
  ) {
    fields.liga = "nao-liga";
  }
  return {
    equipment: pc ? "pc" : undefined,
    symptom: pc ? SERVICE_SYMPTOM[result.servico] : undefined,
    fields,
    description,
    diagnosis: result.nome,
    category: result.servico,
    estimatedUrgency: result.urgencia,
  };
}

// A abertura usa FunnelIntent.confirmedChat e a persistência canônica da
// triagem depois da confirmação, não chaves paralelas contendo o relato.
/** URL encoding only, called by the existing final submit after validation.
 * This does not open a window; the canonical message includes official terms,
 * pricing, chat notes and tracking. */
export function generateWhatsAppLink(
  triageResult: { message: string; reviewConfirmed: true },
  phone: string,
): URL {
  if (!triageResult.reviewConfirmed || !triageResult.message.trim())
    throw new Error("Revisão obrigatória");
  if (!/^\d{12,15}$/.test(phone))
    throw new Error("Número de atendimento inválido");
  const url = new URL(`https://wa.me/${phone}`);
  url.searchParams.set("text", triageResult.message);
  return url;
}
